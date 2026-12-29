import { expect, test } from "@playwright/test";

const medir = () =>
  [...document.querySelectorAll("label")].map((l) => {
    const texto = document.createRange();
    texto.selectNodeContents(l);
    const [caixa, letras] = [l.getBoundingClientRect(), texto.getBoundingClientRect()];
    return { largura: caixa.width, altura: caixa.height, desvio: Math.abs(letras.left - caixa.left - (caixa.right - letras.right)), sobra: letras.width - caixa.width };
  });

// a largura cheia, e as que quebram em duas linhas ou mais
for (const width of [1800, 800, 360, 320]) {
  test(`Chip.Group com minColWidth: sete dias do mesmo tamanho em ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 600 });
    await page.goto("/iframe.html?id=escolhas-chip--mesmo-tamanho&viewMode=story");
    await expect(page.getByRole("checkbox")).toHaveCount(7);
    const chips = await page.evaluate(medir);
    const larguras = chips.map((c) => c.largura);
    expect(Math.min(...larguras)).toBeGreaterThanOrEqual(64);
    // o navegador divide a sobra em frações de pixel
    expect(Math.max(...larguras) - Math.min(...larguras)).toBeLessThan(0.1);
    // a de um chip só: a grade não o estica para baixo
    expect(Math.max(...chips.map((c) => c.altura))).toBeLessThan(50);
    expect(Math.max(...chips.map((c) => c.desvio))).toBeLessThan(1);
    expect(Math.max(...chips.map((c) => c.sobra))).toBeLessThan(0);
  });
}

test("Chip.Group sem minColWidth: cada um com a largura do texto", async ({ page }) => {
  await page.goto("/iframe.html?id=escolhas-chip--um-so&viewMode=story");
  await expect(page.getByRole("radio")).toHaveCount(3);
  const larguras = (await page.evaluate(medir)).map((c) => Math.round(c.largura));
  expect(new Set(larguras).size).toBeGreaterThan(1);
  expect(Math.max(...larguras)).toBeLessThan(100);
});
