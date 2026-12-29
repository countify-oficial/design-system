import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

/** Toda história abre sem erro e nenhuma faz a página rolar de lado, nas quatro telas de conferência. */
const TELAS = [[800, 600], [1366, 768], [1800, 1169], [2560, 1440]] as const;

interface Historia {
  id: string;
  title: string;
  name: string;
  type: string;
}
const { entries } = JSON.parse(readFileSync(new URL("../dist/index.json", import.meta.url), "utf8")) as { entries: Record<string, Historia> };
const todas = Object.values(entries).filter((h) => h.type === "story");

for (const componente of new Set(todas.map((h) => h.title))) {
  const historias = todas.filter((h) => h.title === componente);
  test(componente, async ({ page }) => {
    test.setTimeout(historias.length * 15_000);
    const erros: string[] = [];
    let atual = "";
    page.on("pageerror", (e) => erros.push(`${atual}: ${e.message}`));
    for (const { id, name } of historias) {
      atual = name;
      await page.setViewportSize({ width: TELAS[0][0], height: TELAS[0][1] });
      await page.goto(`/iframe.html?id=${id}&viewMode=story`);
      // a história pode desenhar só no portal (Modal, notificação): basta o Storybook dizer que terminou
      await page.waitForFunction(() => document.body.classList.contains("sb-show-main") || document.body.classList.contains("sb-show-errordisplay"));
      if (await page.evaluate(() => document.body.classList.contains("sb-show-errordisplay"))) erros.push(`${name}: a história não abriu`);
      for (const [width, height] of TELAS) {
        await page.setViewportSize({ width, height });
        const sobra = await page.evaluate(() => new Promise<number>((pronto) => {
          requestAnimationFrame(() => requestAnimationFrame(() => pronto(document.documentElement.scrollWidth - document.documentElement.clientWidth)));
        }));
        if (sobra > 0) erros.push(`${name}: em ${width}×${height}, passa ${sobra}px da largura`);
      }
    }
    expect(erros).toEqual([]);
  });
}
