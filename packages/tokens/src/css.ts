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

/** Letras em rem (16 px por rem): acompanham o tamanho de letra escolhido no navegador. */
const rem = (px: number) => `${px / 16}rem`;
const eachRem = (prefix: string, obj: Record<string, number>) => Object.entries(obj).map(([k, v]) => decl(`${prefix}-${k}`, rem(v)));

const ring = "inset 0 0 0 1px var(--cf-color-divider)";
const raised = `0 ${raisedShadow.offsetY}px ${raisedShadow.blur}px var(--cf-shadow-color), ${ring}`;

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
    ...each("button-height", c.controlHeight.button, "px"),
    ...each("input-height", c.controlHeight.input, "px"),
    ...eachRem("control-font-size", c.controlFontSize),
    ...each("control-padding-x", c.controlPaddingX, "px"),
    decl("touch-target", `${c.touchTarget}px`),
    decl("list-row-height", `${c.listRowHeight}px`),
    decl("compact-row-height", `${c.compactRowHeight}px`),
    decl("gutter-desktop", `${c.gutterDesktop}px`),
  ];
}

export function createCssVariables(): string {
  const fixas = [
    ...Object.entries(palette).flatMap(([nome, tons]) => tons.map((hex, i) => decl(`${nome}-${i}`, hex))),
    decl("font-sans", fontFamily.sans),
    decl("font-mono", fontFamily.mono),
    ...each("font-weight", fontWeight),
    ...eachRem("font-size", fontSize),
    decl("line-height", lineHeight),
    ...Object.entries(headings).flatMap(([k, h]) => [
      decl(`heading-${k}-size`, rem(h.fontSize)), decl(`heading-${k}-line-height`, h.lineHeight), decl(`heading-${k}-weight`, h.fontWeight),
    ]),
    ...each("space", space, "px"),
    ...each("spacing", spacing, "px"),
    ...each("gutter", gutter, "px"),
    ...each("radius", radius, "px"),
    decl("radius-full", `${radiusFull}px`),
    decl("touch-target", `${touchTarget}px`),
    ...each("button-height", controlHeight.button, "px"),
    ...each("input-height", controlHeight.input, "px"),
    ...eachRem("control-font-size", controlFontSize),
    ...each("control-padding-x", controlPaddingX, "px"),
    ...each("icon-size", iconSize, "px"),
    ...each("avatar-size", avatarSize, "px"),
    decl("list-row-height", `${listRowHeight}px`),
    decl("compact-row-height", `${compactRowHeight}px`),
    ...each("switch", switchSize, "px"),
    decl("overline-tracking", `${overlineTracking}em`),
    decl("side-panel-width", `${sidePanelWidth}px`),
    decl("screen-header-height", `${screenHeaderHeight}px`),
    decl("page-title-tracking", `${pageTitleTracking}em`),
    decl("help-icon-size", `${helpIconSize}px`),
    decl("filter-chip-chevron-size", `${filterChipChevronSize}px`),
    ...each("app-shell", appShell, "px"),
    ...each("calendar", calendar, "px"),
    decl("spotlight-width", `${String(spotlightWidth)}px`),
    decl("spotlight-trigger-width", `${spotlightTriggerWidth}px`),
    decl("dialog-width", `${dialogWidth}px`),
    ...each("content-width", contentWidth, "px"),
    ...each("sheet-handle", sheetHandle, "px"),
    ...Object.entries(shadows).map(([k, kind]) => decl(`shadow-${k}`, kind === "ring" ? ring : raised)),
    ...each("z", zIndex),
    ...each("duration", duration, "ms"),
    ...each("easing", easing),
    decl("transition-slide", `${transition.slide}px`),
    decl("transition-scale", transition.scale),
    ...each("focus-ring", focusRing, "px"),
    decl("disabled-opacity", state.disabledOpacity),
    decl("hover-veil", state.hoverVeil),
    decl("pulse-opacity", state.pulseOpacity),
    decl("scrim-opacity", state.scrimOpacity),
    ...each("border", borderWidth, "px"),
    decl("loader-stroke", `${loaderStroke}`),
    decl("icon-stroke", iconGrid.stroke),
    "scrollbar-width: thin;",
  ];
  const bloco = (sel: string, linhas: string[]) => `${sel} {\n  ${linhas.join("\n  ")}\n}`;
  return [
    "/* @countify-oficial/tokens: gerado de src/; não edite à mão */",
    bloco(":root", [...fixas, ...schemeVars("light")]),
    bloco('[data-cf-color-scheme="light"]', schemeVars("light")),
    bloco('[data-cf-color-scheme="dark"]', schemeVars("dark")),
    `@media (prefers-color-scheme: dark) {\n${bloco(':root:not([data-cf-color-scheme="light"])', schemeVars("dark"))}\n}`,
    // o lugar da barra de rolagem fica sempre reservado: a página que rola e a que não rola têm a mesma largura. Sem
    // isso, perto dos 1600 px a barra tirava a janela da escala normal e o menu mudava de tamanho de uma tela para outra
    ":root {\n  scrollbar-gutter: stable;\n}",
    `@media (prefers-reduced-motion: reduce) {\n${bloco(":root", Object.keys(duration).map((k) => decl(`duration-${k}`, "0ms")))}\n}`,
    // em tela comum (menos de 2 pontos por pixel) meio pixel sai borrado e torto no Safari: a borda grossa vira 2 px inteiros
    `@media (max-resolution: 1.99dppx) {\n${bloco(":root", [decl("border-thick", "2px")])}\n}`,
    // :where não soma peso: quem ajusta uma variável em :root continua valendo
    `@media ${compactDensity.media} {\n${bloco(':root:where(:not([data-cf-density="normal"]))', compactas())}\n}`,
    // depois da compacta: na janela baixa, a margem menor vence
    `@media ${shortWindow.media} {\n${bloco(":root", [decl("app-shell-header-height", `${shortWindow.headerHeight}px`), decl("gutter-desktop", `${shortWindow.gutterDesktop}px`)])}\n}`,
  ].join("\n\n") + "\n";
}
