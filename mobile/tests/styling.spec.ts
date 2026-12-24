import { test, expect } from "@playwright/test";
import { mockApi } from "./fixtures/api";

test("the wardrobe prepares an editable prompt without sending it", async ({
  page,
}) => {
  const writes = await mockApi(page);
  await page.goto("/");
  await page.getByRole("tab", { name: /Crear estilo/ }).click();
  await page.getByText("Turtle Check Shirt", { exact: true }).click();
  await page.getByRole("button", { name: "Completar con IA" }).click();
  const input = page.getByRole("textbox", { name: "Mensaje" });
  await expect(input).toHaveValue(/Turtle Check Shirt/);
  await expect(input).toBeEditable();
  expect(writes.some((w) => w.path.endsWith("/messages"))).toBe(false);
});

test("refining a look uses the selected alternative and preserves the draft", async ({
  page,
}) => {
  const writes = await mockApi(page);
  await page.goto("/");
  await page.getByRole("tab", { name: /Assistant/ }).click();
  await page.getByText("Looks de verano", { exact: true }).click();
  const input = page.getByRole("textbox", { name: "Mensaje" });
  await input.fill("Para mañana.");
  await page
    .getByRole("button", { name: "Look de verano", exact: true })
    .click();
  await page.getByText("Usar esta prenda", { exact: true }).click();
  await page.getByRole("button", { name: "Más formal" }).click();
  await expect(input).toHaveValue(
    /^Para mañana\.\s+Hacé una versión más formal.*Camisa alternativa\.$/,
  );
  expect(writes.some((w) => w.path.endsWith("/messages"))).toBe(false);
});

test("news filters tolerate accents and preserve the result after reading", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/");
  await page.getByRole("tab", { name: /Más/ }).click();
  await page.getByRole("button", { name: /Noticias de moda/ }).click();
  const input = page.getByRole("textbox", { name: "Buscar por tema o fuente" });
  await input.fill("mas alla");
  const story = page.getByRole("button", {
    name: /La Semana de la Moda de Tokio/,
  });
  await story.click();
  await expect(
    page.getByRole("button", { name: "Leer en la fuente" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await expect(input).toHaveValue("mas alla");
  await input.fill("zzzzzz");
  await page.getByRole("button", { name: "Borrar filtros" }).click();
  await expect(story).toBeVisible();
});
