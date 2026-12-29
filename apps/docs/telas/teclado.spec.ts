import { expect, test } from "@playwright/test";

/** O que o jsdom dos testes de componente não vê: foco, contorno e largura de verdade. */
test("botão carregando: o foco continua nele", async ({ page }) => {
  await page.goto("/iframe.html?id=botões-button--salvar-carregando&viewMode=story");
  const botao = page.getByRole("button", { name: "Salvar" });
  await botao.focus();
  await page.keyboard.press("Enter");
  await expect(botao).toHaveAttribute("aria-busy", "true");
  await expect(botao).toBeFocused();
  await expect(botao).not.toHaveAttribute("aria-busy", "true");
  await expect(botao).toBeFocused();
});

test("lista: a opção das setas tem contorno; a do mouse, não", async ({ page }) => {
  await page.goto("/iframe.html?id=combobox-select--padrao&viewMode=story");
  await page.getByRole("combobox").click();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator('[data-active="keyboard"]')).toHaveCSS("outline-style", "solid");
  await page.getByRole("option", { name: "Sobral" }).hover();
  await expect(page.locator('[data-active="true"]')).toHaveCSS("outline-style", "none");
});

test("FilterSelect: busca com muitas opções; no celular, campo na folha", async ({ page }) => {
  await page.goto("/iframe.html?id=campos-filterselect--na-barra&viewMode=story");
  await page.getByRole("button", { name: "Estado" }).click();
  await page.getByRole("combobox").fill("cea");
  await page.getByRole("option", { name: "Ceará" }).click();
  await expect(page.getByRole("button", { name: "Estado · Ceará" })).toBeVisible();

  await page.setViewportSize({ width: 360, height: 740 });
  await page.getByRole("button", { name: /Filtros/ }).click();
  await expect(page.getByRole("combobox", { name: "Estado" })).toHaveValue("Ceará");
});
