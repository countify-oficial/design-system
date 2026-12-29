// @vitest-environment node
import { breakpoints } from "@countify-oficial/tokens";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Valor visual só nos tokens: o CSS dos componentes usa as variáveis --cf-*. As exceções são as media queries
// (que não aceitam variável e repetem tokens.breakpoints), o 1px da técnica do VisuallyHidden, o passo de 2px com que o
// ponto do Radio se arredonda para cair em pixel inteiro e, no SkeletonMask, o tamanho (13) e a margem de baixo (3) da caixa
// de marcar do Chrome, guardados quando ela perde o desenho do sistema.
const src = fileURLToPath(new URL("../src/", import.meta.url));
const arquivos = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".module.css"));

/** Os :has() que têm outro dentro. */
const hasDentroDeHas = (css: string) =>
  css.split(":has(").slice(1, -1).filter((parte) => {
    let abertos = 1;
    for (const c of parte) if (abertos > 0) abertos += c === "(" ? 1 : c === ")" ? -1 : 0;
    return abertos > 0;
  });

describe("CSS dos componentes", () => {
  it("Input: a largura natural fixa é só do <input>, e não do select, do textarea nem do botão, que têm a mesma classe", () => {
    const css = readFileSync(`${src}Input/Input.module.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect([...css.matchAll(/([^{}]+)\{[^{}]*\bcontain:/g)].map((m) => m[1]?.trim())).toEqual(["input.input"]);
  });

  it.each(arquivos)("%s só usa valores dos tokens", (arquivo) => {
    const css = readFileSync(src + arquivo, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const condicoes = [...css.matchAll(/@(?:media|container) ([^{]*)\{/g)].map((m) => m[1] ?? "").join(" ");
    const lidas = (regra: RegExp) => [...condicoes.matchAll(regra)].map((m) => Number(m[1]));
    const minimas = lidas(/\(min-width: (\d+)px\)/g);
    for (const q of minimas) expect(Object.values(breakpoints)).toContain(q);
    // "abaixo de" um ponto de quebra é ele menos 1
    const maximas = lidas(/\(max-width: (\d+)px\)/g);
    for (const q of maximas) expect(Object.values(breakpoints)).toContain(q + 1);
    // 480: no toque, janela mais baixa que isso é celular deitado
    const alturas = lidas(/\(min-height: (\d+)px\)/g);
    for (const q of alturas) expect(q).toBe(480);
    const permitidos = new Set([...[...minimas, ...maximas, ...alturas].map((q) => `${q}px`), ...(arquivo.includes("VisuallyHidden") ? ["1px", "-1px"] : []), ...(arquivo.includes("Checkbox") ? ["2px"] : []), ...(arquivo.includes("SkeletonMask") ? ["13px", "-3px"] : [])]);
    expect([...css.matchAll(/-?\d*\.?\d+px/g)].map((m) => m[0]).filter((px) => !permitidos.has(px))).toEqual([]);
    // o navegador recusa, e descarta a regra inteira
    expect(hasDentroDeHas(css)).toEqual([]);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\b\d*\.?\d+m?s\b/);
    expect(css).not.toMatch(/font-family:(?!\s*var\(--cf-)/);
  });
});

describe("contorno", () => {
  // o Safari arredonda por fora e por dentro em separado: só estas três medidas vão a pontos inteiros da tela (tokens/src/css.ts)
  it("todo anel, de qualquer pacote, usa uma das três medidas em pontos inteiros", () => {
    const pacotes = fileURLToPath(new URL("../../", import.meta.url));
    const folhas = readdirSync(pacotes).filter((p) => existsSync(`${pacotes}${p}/src`)).flatMap((p) =>
      readdirSync(`${pacotes}${p}/src`, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".css")).map((f) => `${p}/src/${f}`));
    // o véu do Tour (100vmax) cobre a tela inteira: não é contorno
    const aneis = folhas.flatMap((f) => [...readFileSync(pacotes + f, "utf8").matchAll(/(?:[:,]|inset)\s*0 0 0 (?!100vmax)([^;,]+)/g)].map((m) => `${f}: ${m[1]}`));
    expect(aneis.length).toBeGreaterThan(30);
    expect(aneis.filter((a) => !/: var\(--cf-(border-thin|border-thick|focus-ring-width)\) /.test(a))).toEqual([]);
  });
});
