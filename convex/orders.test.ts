import { expect, test } from "vitest";
import { api, internal } from "./_generated/api";
import { newTest, productData } from "./test.setup";

const customer = { fullName: "Salma Benali", city: "Casablanca", address: "Maarif, rue 12", source: "product_page" as const, locale: "fr" as const };

async function setup(overrides = {}) {
  const t = newTest();
  const productId = await t.run((ctx) => ctx.db.insert("products", productData(overrides)));
  await t.mutation(internal.adminAuth.createUser, { username: "owner", displayName: "Owner", password: "correct horse battery" });
  const res = await t.mutation(api.adminAuth.signIn, { username: "owner", password: "correct horse battery" });
  if (!res.ok) throw new Error(res.error);
  return { t, productId, token: res.token };
}

test("create normalizes '06 12-34 56 78' to +212612345678", async () => {
  const { t, productId } = await setup();
  const res = await t.mutation(api.orders.create, { ...customer, productId, phone: "06 12-34 56 78" });
  const order = await t.run((ctx) => ctx.db.query("orders").first());
  expect(res.orderNumber).toMatch(/^3D-\d{4,}$/);
  expect(order?.phone).toBe("+212612345678");
  expect(order?.locale).toBe("fr");
});

test("rejects '0812345678' and '061234567' with a French message", async () => {
  const { t, productId } = await setup();
  await expect(t.mutation(api.orders.create, { ...customer, productId, phone: "0812345678" })).rejects.toThrow(/Numéro invalide/);
  await expect(t.mutation(api.orders.create, { ...customer, productId, phone: "061234567" })).rejects.toThrow(/Numéro invalide/);
});

test("second order same phone+product within 24h returns the same orderNumber", async () => {
  const { t, productId } = await setup();
  const a = await t.mutation(api.orders.create, { ...customer, productId, phone: "0612345678" });
  const b = await t.mutation(api.orders.create, { ...customer, productId, phone: "+212 6 12 34 56 78" });
  expect(b.orderNumber).toBe(a.orderNumber);
  expect(await t.run((ctx) => ctx.db.query("orders").collect())).toHaveLength(1);
});

test("honeypot returns 3D-0000 and inserts nothing", async () => {
  const { t, productId } = await setup();
  const res = await t.mutation(api.orders.create, { ...customer, productId, phone: "0612345678", website: "http://spam" });
  expect(res.orderNumber).toBe("3D-0000");
  expect(await t.run((ctx) => ctx.db.query("orders").collect())).toHaveLength(0);
});

test("preorder product gives fulfillment 'preorder' and depositRequired true", async () => {
  const { t, productId } = await setup({ stockQty: 0, preorderEnabled: true });
  const res = await t.mutation(api.orders.create, { ...customer, productId, phone: "0612345678" });
  expect(res.fulfillment).toBe("preorder");
  const order = await t.run((ctx) => ctx.db.query("orders").first());
  expect(order?.depositRequired).toBe(true);
});

test("unavailable product (no stock, no preorder) is refused", async () => {
  const { t, productId } = await setup({ stockQty: 0, preorderEnabled: false });
  await expect(t.mutation(api.orders.create, { ...customer, productId, phone: "0612345678" })).rejects.toThrow(/pas disponible/);
});

test("attribution is stored with the order", async () => {
  const { t, productId } = await setup();
  await t.mutation(api.orders.create, { ...customer, productId, phone: "0612345678", attribution: { utmSource: "instagram", fbclid: "abc", landingPage: "/imprimantes-3d/bambu-lab-a1" } });
  const order = await t.run((ctx) => ctx.db.query("orders").first());
  expect(order?.attribution).toEqual({ utmSource: "instagram", fbclid: "abc", landingPage: "/imprimantes-3d/bambu-lab-a1" });
});

test("delivered decrements stock and undoing it restores stock", async () => {
  const { t, productId, token } = await setup({ stockQty: 2 });
  await t.mutation(api.orders.create, { ...customer, productId, phone: "0612345678" });
  const order = await t.run((ctx) => ctx.db.query("orders").first());
  await t.mutation(api.orders.adminUpdate, { token, id: order!._id, status: "delivered" });
  expect((await t.run((ctx) => ctx.db.get(productId)))?.stockQty).toBe(1);
  await t.mutation(api.orders.adminUpdate, { token, id: order!._id, status: "confirmed" });
  expect((await t.run((ctx) => ctx.db.get(productId)))?.stockQty).toBe(2);
});

test("adminExportCsv includes header, order row and attribution columns", async () => {
  const { t, productId, token } = await setup();
  await t.mutation(api.orders.create, { ...customer, productId, phone: "0612345678", attribution: { utmCampaign: "launch" } });
  const csv = await t.query(api.orders.adminExportCsv, { token });
  const [header, row] = csv.trim().split("\n");
  expect(header).toContain("orderNumber");
  expect(header).toContain("utmCampaign");
  expect(row).toContain("+212612345678");
  expect(row).toContain("launch");
});

test("CSV export neutralises spreadsheet formulas in customer input", async () => {
  const { t, productId, token } = await setup();
  await t.mutation(api.orders.create, { ...customer, fullName: "=HYPERLINK(\"http://evil\")", productId, phone: "0612345678" });
  const csv = await t.query(api.orders.adminExportCsv, { token });
  expect(csv).not.toMatch(/,=HYPERLINK|,"=HYPERLINK/);
  expect(csv).toContain("'=HYPERLINK");
});
