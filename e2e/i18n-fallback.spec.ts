import { expect, test } from "@playwright/test";
import fs from "node:fs";

/** A product with French content only: its English URL must not be a 404 dead end. */
test("EN URL of a French-only product redirects to the English catalog", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  const password = fs.readFileSync(".superpowers/backup/local-admin-password.txt", "utf8").trim();
  await page.goto("/admin");
  await page.getByLabel("Identifiant").fill("owner");
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.getByRole("button", { name: "Produits" }).click();
  await page.getByRole("button", { name: "+ Nouveau produit" }).click();
  await page.getByLabel("Modèle").fill("TestFR");
  await page.getByLabel("Slug (URL)").fill("e2e-fr-only");
  await page.getByLabel("Prix (DH)").fill("1000");
  await page.getByLabel("Description courte (cartes, 1–2 lignes)").fill("Produit de test FR uniquement");
  await page.getByLabel("Visible sur le site").uncheck();
  await page.getByLabel("Visible sur le site").check();
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("/e2e-fr-only")).toBeVisible();
  try {
    await page.waitForTimeout(61_000); // public pages cache Convex reads for 60 s
    const fr = await page.goto("/imprimantes-3d/e2e-fr-only");
    expect(fr?.status()).toBe(200);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(0);
    await page.goto("/en/3d-printers/e2e-fr-only");
    await expect(page).toHaveURL(/\/en\/3d-printers$/);
  } finally {
    await page.goto("/admin#tab=products");
    await page.getByRole("button", { name: "Produits" }).click();
    await page.locator("tr", { hasText: "e2e-fr-only" }).getByRole("button", { name: "Modifier" }).click();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Supprimer" }).click();
    await expect(page.getByText("/e2e-fr-only")).toHaveCount(0);
  }
});
