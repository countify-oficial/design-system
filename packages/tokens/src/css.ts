// Variáveis CSS (--cf-*) geradas dos tokens: o build grava em dist/tokens.css.
// Modo: segue o sistema; data-cf-color-scheme="light" | "dark" num elemento força o modo dele para baixo.
import { colors, palette, type ColorScheme } from "./colors.js";
import { iconGrid } from "./icons.js";
import {
  appShell, avatarSize, calendar, chart, controlFontSize, spotlightTriggerWidth, spotlightWidth, controlHeight, controlPaddingX, duration, easing, focusRing, fontFamily, fontSize, fontWeight, gutter,
  compactDensity, compactRowHeight, contentWidth, dialogWidth, headings, iconSize, lineHeight, listRowHeight, overlineTracking, loaderStroke, radius, radiusFull, raisedShadow, shadows, sheetHandle, sidePanelWidth, screenHeaderHeight, shortWindow, pageTitleTracking, helpIconSize, filterChipChevronSize, switchSize, space, spacing, state,
  borderWidth, touchTarget, transition, zIndex,
} from "./scales.js";

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
const decl = (name: string, value: string | number) => `--cf-${kebab(name)}: ${value};`;
const each = (prefix: string, obj: Record<string, string | number>, unit = "") =>
  Object.entries(obj).map(([k, v]) => decl(`${prefix}-${k}`, `${v}${unit}`));

/** Um número do desenho em px, na proporção da tela (--cf-scale, do `referenceScreen` do provider). */
export const scaledPx = (n: number): string => `calc(${n} * var(--cf-px, 1px))`;
const px = (n: number) => `calc(${n} * var(--cf-px))`;
const eachPx = (prefix: string, obj: Record<string, number>) => Object.entries(obj).map(([k, v]) => decl(`${prefix}-${k}`, px(v)));
/** Linhas: nunca somem na tela pequena. */
const linha = (n: number) => `max(${Math.min(n, 1)}px, ${px(n)})`;
/** Em pontos inteiros da tela: o Safari arredonda por fora e por dentro do anel em separado, e 2,46 saía 2 de um lado e 3 do outro. */
const emPontos = (medida: string) => `max(var(--cf-device-px), round(nearest, ${medida}, var(--cf-device-px)))`;
const inteira = (n: number) => emPontos(linha(n));
const eachLinha = (prefix: string, obj: Record<string, number>) => Object.entries(obj).map(([k, v]) => decl(`${prefix}-${k}`, linha(v)));

/** Letras em rem (16 px por rem): acompanham o tamanho de letra escolhido no navegador. */
const rem = (px: number) => `${px / 16}rem`;
const eachRem = (prefix: string, obj: Record<string, number>) => Object.entries(obj).map(([k, v]) => decl(`${prefix}-${k}`, rem(v)));

const ring = "inset 0 0 0 var(--cf-border-thin) var(--cf-color-divider)";
const raised = `0 ${px(raisedShadow.offsetY)} ${px(raisedShadow.blur)} var(--cf-shadow-color), ${ring}`;

function schemeVars(scheme: ColorScheme): string[] {
  return [
    ...Object.entries(colors[scheme]).map(([k, v]) => decl(`color-${k}`, v)),
    decl("shadow-color", raisedShadow.color[scheme]),
    // séries dos gráficos: degraus da escala azul por modo (--cf-chart-series-1…4)
    ...chart.seriesShades[scheme].map((t, i) => decl(`chart-series-${String(i + 1)}`, palette.blue[t])),
    `color-scheme: ${scheme};`,
    // a barra de rolagem do ScrollArea em toda a página; repetida em cada modo para seguir o modo forçado num trecho
    "scrollbar-color: var(--cf-color-border-strong) transparent;",
  ];
}

/** As variáveis que a densidade compacta redefine (janela pequena no computador). */
function compactas(): string[] {
  const c = compactDensity;
  return [
    ...eachRem("font-size", c.fontSize),
    ...Object.entries(c.headings).map(([k, v]) => decl(`heading-${k}-size`, rem(v))),
    ...eachPx("button-height", c.controlHeight.button),
    ...eachPx("input-height", c.controlHeight.input),
    ...eachRem("control-font-size", c.controlFontSize),
    ...eachPx("control-padding-x", c.controlPaddingX),
    decl("touch-target", px(c.touchTarget)),
    decl("list-row-height", px(c.listRowHeight)),
    decl("compact-row-height", px(c.compactRowHeight)),
    decl("gutter-desktop", px(c.gutterDesktop)),
  ];
}

export function createCssVariables(): string {
  const fixas = [
    decl("px", "calc(1px * var(--cf-scale, 1))"),
    // um ponto da tela, em px do CSS: abaixo, o das telas de 2 e 3; o provider põe o do zoom (hooks/src/screenScale.ts)
    decl("device-px", "1px"),
    // o provider troca as três quando há escala: ver medirCampo, em hooks/src/screenScale.ts
    decl("field-contain", "none"),
    decl("field-natural-width", "none"),
    decl("field-natural-width-medium", "none"),
    ...Object.entries(palette).flatMap(([nome, tons]) => tons.map((hex, i) => decl(`${nome}-${i}`, hex))),
    decl("font-sans", fontFamily.sans),
    decl("font-mono", fontFamily.mono),
    ...each("font-weight", fontWeight),
    ...eachRem("font-size", fontSize),
    decl("line-height", lineHeight),
    ...Object.entries(headings).flatMap(([k, h]) => [
      decl(`heading-${k}-size`, rem(h.fontSize)), decl(`heading-${k}-line-height`, h.lineHeight), decl(`heading-${k}-weight`, h.fontWeight),
    ]),
    ...eachPx("space", space),
    ...eachPx("spacing", spacing),
    ...eachPx("gutter", gutter),
    ...eachPx("radius", radius),
    decl("radius-full", `${radiusFull}px`),
    decl("touch-target", px(touchTarget)),
    ...eachPx("button-height", controlHeight.button),
    ...eachPx("input-height", controlHeight.input),
    ...eachRem("control-font-size", controlFontSize),
    ...eachPx("control-padding-x", controlPaddingX),
    ...eachPx("icon-size", iconSize),
    ...eachPx("avatar-size", avatarSize),
    decl("list-row-height", px(listRowHeight)),
    decl("compact-row-height", px(compactRowHeight)),
    ...eachPx("switch", switchSize),
    decl("overline-tracking", `${overlineTracking}em`),
    decl("side-panel-width", px(sidePanelWidth)),
    decl("screen-header-height", px(screenHeaderHeight)),
    decl("page-title-tracking", `${pageTitleTracking}em`),
    decl("help-icon-size", px(helpIconSize)),
    decl("filter-chip-chevron-size", px(filterChipChevronSize)),
    ...eachPx("app-shell", appShell),
    ...eachPx("calendar", calendar),
    decl("spotlight-width", px(spotlightWidth)),
    decl("spotlight-trigger-width", px(spotlightTriggerWidth)),
    decl("dialog-width", px(dialogWidth)),
    ...eachPx("content-width", contentWidth),
    ...eachPx("sheet-handle", sheetHandle),
    ...Object.entries(shadows).map(([k, kind]) => decl(`shadow-${k}`, kind === "ring" ? ring : raised)),
    ...each("z", zIndex),
    ...each("duration", duration, "ms"),
    ...each("easing", easing),
    decl("transition-slide", px(transition.slide)),
    decl("transition-scale", transition.scale),
    ...eachLinha("focus-ring", focusRing),
    decl("disabled-opacity", state.disabledOpacity),
    decl("pressed-opacity", state.pressedOpacity),
    decl("hover-veil", state.hoverVeil),
    decl("pulse-opacity", state.pulseOpacity),
    decl("scrim-opacity", state.scrimOpacity),
    // pixel inteiro: o fio quebrado o navegador arredonda para baixo, e cada linha da tabela ficaria mais baixa. O provider põe o da escala
    decl("border-thin-px", `${borderWidth.thin}px`),
    decl("border-thin", "var(--cf-border-thin-px)"),
    decl("border-thick", linha(borderWidth.thick)),
    decl("loader-stroke", `${loaderStroke}`),
    decl("icon-stroke", iconGrid.stroke),
    "scrollbar-width: thin;",
  ];
  const bloco = (sel: string, linhas: string[]) => `${sel} {\n  ${linhas.join("\n  ")}\n}`;
  return [
    "/* @countify-oficial/tokens: gerado de src/; não edite à mão */",
    bloco(":root", [...fixas, ...schemeVars("light")]),
    // a letra é em rem: segue a proporção pela raiz. :where não soma peso: o app que muda a letra da raiz continua mandando.
    // 1rem na raiz é o tamanho escolhido no navegador, como 100%, mas sem o mínimo de 9 px que ele põe na letra em porcentagem
    ":where(:root) {\n  font-size: calc(1rem * var(--cf-scale, 1));\n}",
    // no papel, o tamanho de sempre; o provider grava a escala no style do <html>, e só o !important passa por cima
    "@media print {\n:root {\n  --cf-scale: 1 !important;\n  --cf-border-thin: 1px !important;\n  --cf-field-contain: none !important;\n}\n}",
    // quem lê a medida por JS recebe px, e não a conta
    '@property --cf-touch-target {\n  syntax: "<length>";\n  inherits: true;\n  initial-value: 0px;\n}',
    bloco('[data-cf-color-scheme="light"]', schemeVars("light")),
    bloco('[data-cf-color-scheme="dark"]', schemeVars("dark")),
    `@media (prefers-color-scheme: dark) {\n${bloco(':root:not([data-cf-color-scheme="light"])', schemeVars("dark"))}\n}`,
    `@media (prefers-reduced-motion: reduce) {\n${bloco(":root", Object.keys(duration).map((k) => decl(`duration-${k}`, "0ms")))}\n}`,
    // em tela comum (menos de 2 pontos por pixel) meio pixel sai borrado e torto no Safari: a borda grossa vira 2 px inteiros
    `@media (max-resolution: 1.99dppx) {\n${bloco(":root", [decl("border-thick", linha(2))])}\n}`,
    // um fio a mais que 1/3: um a menos, e o Safari corta o ponto inteiro
    `@media (min-resolution: 2dppx) {\n${bloco(":root", [decl("device-px", "0.5px")])}\n}`,
    `@media (min-resolution: 3dppx) {\n${bloco(":root", [decl("device-px", "0.3334px")])}\n}`,
    // navegador sem round() fica com a linha quebrada, e não sem o anel de foco
    `@supports (width: round(nearest, 1px, 1px)) {\n${bloco(":root", [
      ...Object.entries(focusRing).map(([k, v]) => decl(`focus-ring-${k}`, inteira(v))),
      // com zoom, o pixel do CSS também quebra
      decl("border-thin", emPontos("var(--cf-border-thin-px)")),
      decl("border-thick", inteira(borderWidth.thick)),
    ])}\n@media (max-resolution: 1.99dppx) {\n${bloco(":root", [decl("border-thick", inteira(2))])}\n}\n}`,
    // :where não soma peso: quem ajusta uma variável em :root continua valendo
    `@media ${compactDensity.media} {\n${bloco(':root:where(:not([data-cf-density="normal"]))', compactas())}\n}`,
    // depois da compacta: na janela baixa, a margem menor vence
    `@media ${shortWindow.media} {\n${bloco(":root", [decl("app-shell-header-height", px(shortWindow.headerHeight)), decl("gutter-desktop", px(shortWindow.gutterDesktop))])}\n}`,
  ].join("\n\n") + "\n";
}
