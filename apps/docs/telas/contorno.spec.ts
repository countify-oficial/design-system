import { expect, test, type Browser, type BrowserContext } from "@playwright/test";
import { porComponente } from "./historias";

/**
 * O contorno tem a mesma espessura nos quatro lados. O Safari arredonda o lado de fora e o de dentro em separado: 2,46 pontos
 * saem 2 de um lado e 3 do outro. O WebKit do Playwright não repete isso, então aqui se confere a causa, com todos os estados de
 * foco acesos: nenhuma linha tem fração de ponto.
 */
// a do dono: escala 1,23, em que 2 px viram 2,46
const DO_PROBLEMA = { width: 2560, height: 1440, pontos: 1 };
const TELAS = [
  { width: 800, height: 600, pontos: 1 },
  { width: 1440, height: 900, pontos: 2 },
  { width: 1800, height: 1169, pontos: 2 },
  { width: 1800, height: 1169, pontos: 2.2 }, // zoom de 110%
  { width: 1800, height: 1169, pontos: 3 }, // zoom de 150%
  { width: 3840, height: 2160, pontos: 1 },
  { width: 7680, height: 4320, pontos: 1 },
];

function linhasQuebradas() {
  const quebradas = new Set<string>();
  const acender = (regras: CSSRuleList) => {
    for (const r of regras) {
      if (r instanceof CSSStyleRule && r.selectorText.includes(":focus")) r.selectorText = r.selectorText.replaceAll(/:focus(-visible|-within)?/g, ":not(html)");
      else if ("cssRules" in r) acender(r.cssRules as CSSRuleList);
    }
  };
  for (const folha of document.styleSheets) acender(folha.cssRules);
  for (const e of document.querySelectorAll("body *")) {
    if (e.closest('body > [class^="sb-"]')) continue; // a moldura do Storybook
    for (const parte of ["", "::before", "::after"]) {
      const s = getComputedStyle(e, parte);
      if (parte && s.content === "none") continue;
      // sombra sem borrão: o anel e as linhas de um lado só ("cor x y borrão espessura inset"). A espessura de border e outline
      // o navegador já leva ao ponto inteiro
      const medidas = s.boxShadow.split(/,(?![^(]*\))/).filter((x) => / 0px -?[\d.]+px( inset)?$/.test(x)).flatMap((x) => x.replace(/^.*\)/, "").match(/-?[\d.]+px/g) ?? []);
      for (const m of medidas) {
        const n = Number.parseFloat(m) * devicePixelRatio;
        if (Math.abs(n - Math.round(n)) > 0.02) quebradas.add(`${e.tagName.toLowerCase()}.${e.classList[0] ?? ""}${parte}: ${m}`);
      }
    }
  }
  return [...quebradas];
}

// o Playwright só fecha sozinho o contexto que ele mesmo abre; abertos, estes enchem a memória até a máquina cair
let contexto: BrowserContext | undefined;
test.afterEach(async () => {
  await contexto?.close();
  contexto = undefined;
});

async function abrir(browser: Browser, { width, height, pontos }: typeof DO_PROBLEMA) {
  contexto = await browser.newContext({ viewport: { width, height }, screen: { width, height }, deviceScaleFactor: pontos, reducedMotion: "reduce" });
  const page = await contexto.newPage();
  return async (id: string) => {
    await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=referencia:sim`);
    await page.waitForFunction(() => document.body.classList.contains("sb-show-main"));
    return page.evaluate(linhasQuebradas);
  };
}

for (const [componente, historias] of porComponente) {
  test(componente, async ({ browser }) => {
    test.setTimeout(historias.length * 15_000);
    const medir = await abrir(browser, DO_PROBLEMA);
    const erros: string[] = [];
    for (const { id, name } of historias) for (const q of await medir(id)) erros.push(`${name}: ${q}`);
    expect(erros).toEqual([]);
  });
}

// toda linha sai das três medidas dos tokens: nas outras telas, basta quem usa as três (o campo e as abas)
for (const tela of TELAS) {
  test(`${tela.width}×${tela.height} a ${tela.pontos} pontos`, async ({ browser }) => {
    const medir = await abrir(browser, tela);
    for (const id of ["campos-textinput--padrao", "navegação-tabs--sublinhadas", "campos-fileinput--padrao"]) expect(await medir(id)).toEqual([]);
  });
}
