import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { newTest } from "./test.setup";

const base = { type: "quote" as const, name: "Lycée Al Khawarizmi", message: "10 imprimantes pour un fablab", locale: "fr" as const, segment: "pro" as const };

test("leads.create rejects when both phone and email are missing or invalid", async () => {
  const t = newTest();
  await expect(t.mutation(api.leads.create, { ...base, phone: "123", email: "not-an-email" })).rejects.toThrow(/téléphone ou un e-mail/);
});

test("leads.create accepts an email only and stores status new", async () => {
  const t = newTest();
  await t.mutation(api.leads.create, { ...base, email: "Prof@Ecole.ma ", quantity: 10 });
  const lead = await t.run((ctx) => ctx.db.query("leads").first());
  expect(lead?.email).toBe("prof@ecole.ma");
  expect(lead?.status).toBe("new");
  expect(lead?.quantity).toBe(10);
});

test("leads.create honeypot stores nothing", async () => {
  const t = newTest();
  await t.mutation(api.leads.create, { ...base, phone: "0612345678", website: "x" });
  expect(await t.run((ctx) => ctx.db.query("leads").collect())).toHaveLength(0);
});
