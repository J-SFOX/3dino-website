import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

test("COD order: validation errors, then submit → thank-you page with the order number", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one real order per run is enough");
  await page.goto("/imprimantes-3d/bambu-lab-a1?utm_source=e2e&utm_campaign=smoke");
  const form = page.locator("#commander form");
  await form.getByRole("button", { name: /Commander, paiement/ }).click();
  await expect(form.getByText("Merci d'indiquer votre nom complet.")).toBeVisible();
  await form.getByLabel("Nom complet").fill("Test E2E");
  await form.getByLabel("Téléphone (WhatsApp)").fill("06 99 88 77 66");
  await form.getByLabel("Ville").fill("Casablanca");
  await form.getByLabel("Adresse ou quartier").fill("Maarif, test e2e");
  await form.getByRole("button", { name: /Commander, paiement/ }).click();
  await expect(page).toHaveURL(/\/merci\/3D-\d+/);
  await expect(page.locator("h1")).toHaveText("Merci ! Votre commande est bien reçue.");
  await expect(page.getByRole("link", { name: "Confirmer sur WhatsApp" })).toHaveAttribute("href", /wa\.me/);
});

test("quiz → recommendation → WhatsApp link carries the answers", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.goto("/quelle-imprimante-3d-choisir");
  for (const label of ["Apprendre, loisirs, maison", "Jamais imprimé", "Une couleur suffit", "Moyens (pièces, rangements…)", "Moins de 6 000 DH"]) {
    await page.getByRole("button", { name: new RegExp(label.replace(/[()…]/g, ".")) }).click();
  }
  await expect(page.getByRole("heading", { level: 2, name: /est faite pour vous/ })).toBeVisible();
  const href = await page.getByRole("link", { name: "Demander conseil sur WhatsApp" }).first().getAttribute("href");
  expect(decodeURIComponent(href ?? "")).toContain("Moins de 6 000 DH");
});

test("pro quote form saves a lead", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.goto("/professionnels");
  const form = page.locator("#devis form");
  await form.getByLabel("Nom et prénom").fill("Test E2E École");
  await form.getByLabel("E-mail").fill("e2e@example.com");
  await form.getByLabel("Votre besoin").fill("Test automatique, à ignorer");
  await form.getByRole("button", { name: "Recevoir mon devis" }).click();
  await expect(page.getByText("Merci, c'est bien reçu !")).toBeVisible();
});
