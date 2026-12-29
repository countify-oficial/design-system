import { describe, expect, it } from "vitest";
import { colors, compactDensity, createCssVariables, duration, fontSize, nativeRaisedShadow, palette, primary, resolveSpacing, shortWindow, type ColorRole, type ColorScheme } from "../src/index.js";

// contraste WCAG: o guia pede 4,5:1 no texto
function contrast(a: string, b: string): number {
  const lum = (h: string) => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map((i) => {
      const x = parseInt(h.slice(i, i + 2), 16) / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x = 0, y = 0] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const schemes: ColorScheme[] = ["light", "dark"];

describe("cores", () => {
  it.each(schemes)("texto com 4,5:1 sobre os fundos no modo %s", (scheme) => {
    const c = colors[scheme];
    const textos: ColorRole[] = ["text", "text2", "text3", "label", "accent", "up", "down", "warn"];
    const fundos: ColorRole[] = ["bg", "card", "sheet", "field"];
    const pares: [ColorRole, ColorRole][] = [
      ...textos.flatMap((t) => fundos.map((f): [ColorRole, ColorRole] => [t, f])),
      ["onButton", "button"], ["bg", "down"], ["accent", "accentTint"], ["up", "upTint"], ["warn", "warnTint"], ["down", "downTint"], ["text", "downTint"], ["text2", "downTint"], ["bg", "text"], ["label", "chip"],
    ];
    for (const [t, f] of pares) expect(contrast(c[t], c[f]), `${t} sobre ${f}`).toBeGreaterThanOrEqual(4.5);
  });

  it.each(schemes)("aviso (Notification) no modo %s: ação e fechar com as cores do outro modo têm 4,5:1", (scheme) => {
    const c = colors[scheme];
    const o = colors[scheme === "light" ? "dark" : "light"];
    // padrão: fundo text, ação no accent do outro modo, fechar no text do outro; vermelho: fundo down, os dois no text do outro
    for (const [nome, frente, fundo] of [["ação", o.accent, c.text], ["fechar", o.text, c.text], ["ação e fechar no vermelho", o.text, c.down]]) {
      expect(contrast(frente ?? "", fundo ?? ""), nome).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(schemes)("contorno de controle com 3:1 sobre os fundos no modo %s", (scheme) => {
    const c = colors[scheme];
    for (const f of ["bg", "card", "sheet", "field"] as const) expect(contrast(c.controlBorder, c[f]), `controlBorder sobre ${f}`).toBeGreaterThanOrEqual(3);
  });

  it("a cor principal é #225BA5 no claro e #8CBAF2 no escuro; o botão é #225BA5 nos dois", () => {
    expect(primary("light")).toBe("#225BA5");
    expect(primary("dark")).toBe("#8CBAF2");
    expect(colors.light.button).toBe("#225BA5");
    expect(colors.dark.button).toBe("#225BA5");
  });

  it.each(Object.keys(palette))("escala %s: 10 tons, do mais claro ao mais escuro", (nome) => {
    const tons = palette[nome as keyof typeof palette];
    expect(tons).toHaveLength(10);
    for (let i = 1; i < tons.length; i++) expect(contrast(tons[i] ?? "", "#FFFFFF")).toBeGreaterThan(contrast(tons[i - 1] ?? "", "#FFFFFF"));
  });
});

describe("variáveis CSS", () => {
  const css = createCssVariables();
  const bloco = (sel: string) => css.slice(css.indexOf(sel), css.indexOf("}", css.indexOf(sel)));

  it("cada papel aparece com o valor de cada modo", () => {
    for (const scheme of schemes) {
      const b = bloco(`[data-cf-color-scheme="${scheme}"]`);
      for (const [papel, hex] of Object.entries(colors[scheme])) {
        expect(b).toContain(`--cf-color-${papel.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}: ${hex};`);
      }
    }
  });

  it("a barra de rolagem fina do ScrollArea vale na página toda, nos dois modos", () => {
    expect(bloco(":root")).toContain("scrollbar-width: thin;");
    for (const sel of [":root", '[data-cf-color-scheme="light"]', '[data-cf-color-scheme="dark"]', ':root:not([data-cf-color-scheme="light"])']) {
      expect(bloco(sel)).toContain("scrollbar-color: var(--cf-color-border-strong) transparent;");
    }
  });

  it("não sai valor vazio", () => {
    expect(css).not.toMatch(/undefined|NaN|\[object/);
  });

  it("reduzir movimento zera todas as durações", () => {
    const reduz = css.slice(css.indexOf("prefers-reduced-motion"));
    // no CSS a chave vira kebab: spinSlow → spin-slow
    for (const k of Object.keys(duration)) expect(reduz).toContain(`--cf-duration-${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}: 0ms;`);
  });
});

describe("React Native", () => {
  it("a sombra elevada vira props de sombra", () => {
    expect(nativeRaisedShadow("light")).toEqual({ shadowColor: "#182A42", shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.16, shadowRadius: 20, elevation: 16 });
    expect(nativeRaisedShadow("dark").shadowColor).toBe("#000000");
  });
});

describe("espaço", () => {
  it("resolveSpacing aceita tamanho, degrau da grade de 4 e 0", () => {
    expect([resolveSpacing("xs"), resolveSpacing("lg"), resolveSpacing(3), resolveSpacing(5), resolveSpacing(0)]).toEqual([4, 24, 12, 20, 0]);
  });
});

describe("proporção da tela", () => {
  const css = createCssVariables();

  it("toda medida em px segue --cf-scale: fora dela, só o cano arredondado e o fio, de pixel inteiro", () => {
    const soltos = [...css.matchAll(/^\s*(--cf-[\w-]+): (?!.*var\(--cf-(?:px|scale|border-thin))(.*\d(?:\.\d+)?px.*);$/gm)].map((m) => m[1]);
    expect([...new Set(soltos)]).toEqual(["--cf-device-px", "--cf-radius-full", "--cf-border-thin-px", "--cf-border-thin"]);
    expect(css).toContain("--cf-px: calc(1px * var(--cf-scale, 1));");
    expect(css).toContain("--cf-border-thick: max(1px, calc(1.5 * var(--cf-px)));");
  });

  it("o anel e a borda grossa têm pontos inteiros da tela, e sem round() continuam a existir", () => {
    const inteiras = css.slice(css.indexOf("@supports (width: round("));
    expect(inteiras).toContain("--cf-border-thin: max(var(--cf-device-px), round(nearest, var(--cf-border-thin-px), var(--cf-device-px)));");
    for (const n of ["focus-ring-width", "focus-ring-offset", "border-thick"]) {
      expect(css).toMatch(new RegExp(`--cf-${n}: max\\(1px`));
      expect(inteiras).toMatch(new RegExp(`--cf-${n}: max\\(var\\(--cf-device-px\\), round\\(nearest, max\\(1px, .*\\), var\\(--cf-device-px\\)\\)\\);`));
    }
  });

  it("a letra, em rem, segue pela raiz, sem somar peso; no papel, o tamanho de sempre", () => {
    expect(css).toContain(":where(:root) {\n  font-size: calc(1rem * var(--cf-scale, 1));\n}");
    expect(css).toMatch(/@media print \{\s*:root \{\s*--cf-scale: 1 !important;/);
  });
});

describe("densidade compacta", () => {
  it("só no computador com janela pequena, e nenhuma letra abaixo de 13", () => {
    // em cada alternativa da media: largura de computador e mouse (no toque, os alvos de 44 ficam)
    for (const parte of compactDensity.media.split(", ")) expect(parte).toMatch(/^\(min-width: 768px\).*\(pointer: fine\)$/);
    expect(Math.min(...Object.values(compactDensity.fontSize), ...Object.values(compactDensity.controlFontSize))).toBeGreaterThanOrEqual(13);
    // menor que a escala normal, nunca maior
    for (const k of Object.keys(fontSize) as (keyof typeof fontSize)[]) expect(compactDensity.fontSize[k]).toBeLessThanOrEqual(fontSize[k]);
  });
  it("em tela comum a borda grossa tem pixels inteiros", () => {
    expect(createCssVariables()).toMatch(/@media \(max-resolution: 1\.99dppx\) \{\s*:root \{\s*--cf-border-thick: max\(1px, calc\(2 \* var\(--cf-px\)\)\);/);
  });

  it("o CSS redefine as variáveis dentro da media da janela pequena", () => {
    const css = createCssVariables();
    const bloco = css.slice(css.indexOf(`@media ${compactDensity.media}`));
    expect(bloco).toContain("--cf-font-size-md: 0.9375rem;");
    expect(bloco).toContain("--cf-button-height-sm: calc(36 * var(--cf-px));");
    expect(bloco).toContain("--cf-heading-page-title-size: 1.5rem;");
    expect(bloco).toContain("--cf-gutter-desktop: calc(24 * var(--cf-px));");
    // density="normal" no provider desliga, sem dar mais peso ao bloco
    expect(bloco).toContain(':root:where(:not([data-cf-density="normal"])) {');
    // a janela baixa vem depois, para a margem dela vencer a da compacta
    expect(bloco.slice(bloco.indexOf(`@media ${shortWindow.media}`))).toContain("--cf-gutter-desktop: calc(16 * var(--cf-px));");
  });
});
