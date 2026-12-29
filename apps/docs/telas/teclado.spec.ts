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

test("seta parada da paginação: apagada e sem o realce do mouse", async ({ page }) => {
  await page.goto("/iframe.html?id=navegação-pagination--padrao&viewMode=story");
  await page.getByRole("button", { name: "Página 1", exact: true }).click();
  const seta = page.getByRole("button", { name: "Página anterior" });
  await expect(seta).toHaveAttribute("aria-disabled", "true");
  const apagada = await page.evaluate(() => {
    const e = document.body.appendChild(document.createElement("i"));
    e.style.color = "var(--cf-color-text3)";
    const cor = getComputedStyle(e).color;
    e.remove();
    return cor;
  });
  await expect(seta).toHaveCSS("color", apagada);
  await seta.hover();
  await expect(seta).toHaveCSS("background-image", "none");
  // a que anda continua acesa
  const proxima = page.getByRole("button", { name: "Próxima página" });
  await proxima.hover();
  await expect(proxima).not.toHaveCSS("background-image", "none");
});

test("botão de ícone carregando: sem o realce do mouse", async ({ page }) => {
  await page.goto("/iframe.html?id=botões-actionicon--estados&viewMode=story");
  const botao = page.locator('button[aria-busy="true"]').first();
  await botao.hover();
  await expect(botao).toHaveCSS("background-image", "none");
});
