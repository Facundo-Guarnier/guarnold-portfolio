import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_RPC, simularRpc } from "./helpers";

// El modo sigue al del dispositivo hasta que el visitante elige uno en el selector.

const luminosidadDelFondo = (page: Page) =>
  page.evaluate(() => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue("--md-sys-color-background").trim();
    return [1, 3, 5].reduce((suma, i) => suma + parseInt(hex.slice(i, i + 2), 16), 0) / 3;
  });
const esOscuro = async (page: Page) => (await luminosidadDelFondo(page)) < 128;

for (const modo of ["light", "dark"] as const) {
  test(`sin elección guardada arranca como el sistema (${modo})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: modo });
    await simularRpc(page, { body: FIXTURE_RPC });
    await page.goto("/");

    await expect.poll(() => esOscuro(page)).toBe(modo === "dark");
  });
}

test("la elección del visitante manda sobre el sistema, y restablecer vuelve a seguirlo", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await simularRpc(page, { body: FIXTURE_RPC });
  await page.goto("/");
  await expect.poll(() => esOscuro(page)).toBe(true);

  await page.getByLabel("Abrir configuración de tema").click();
  await page.getByLabel("Modo claro").click();
  await expect.poll(() => esOscuro(page)).toBe(false);
  await page.reload();
  await expect.poll(() => esOscuro(page)).toBe(false);

  await page.getByLabel("Abrir configuración de tema").click();
  await page.getByRole("button", { name: "Restablecer tema original" }).click();
  await expect.poll(() => esOscuro(page)).toBe(true);
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => esOscuro(page)).toBe(false);
});
