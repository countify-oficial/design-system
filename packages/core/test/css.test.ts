// @vitest-environment node
import { breakpoints } from "@countify-oficial/tokens";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Valor visual só nos tokens: o CSS dos componentes usa as variáveis --cf-*. As exceções são as media queries
// (que não aceitam variável e repetem tokens.breakpoints), o 1px da técnica do VisuallyHidden e, no SkeletonMask, o
// tamanho (13) e a margem de baixo (3) da caixa de marcar do Chrome, guardados quando ela perde o desenho do sistema.
const src = fileURLToPath(new URL("../src/", import.meta.url));
const arquivos = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".module.css"));

describe("CSS dos componentes", () => {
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
    const permitidos = new Set([...[...minimas, ...maximas, ...alturas].map((q) => `${q}px`), ...(arquivo.includes("VisuallyHidden") ? ["1px", "-1px"] : []), ...(arquivo.includes("SkeletonMask") ? ["13px", "-3px"] : [])]);
    expect([...css.matchAll(/-?\d*\.?\d+px/g)].map((m) => m[0]).filter((px) => !permitidos.has(px))).toEqual([]);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\b\d*\.?\d+m?s\b/);
    expect(css).not.toMatch(/font-family:(?!\s*var\(--cf-)/);
  });
});
