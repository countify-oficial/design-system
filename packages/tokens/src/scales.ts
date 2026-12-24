// Letra, espaço, cantos, tamanhos, sombras, camadas, movimento e pontos de quebra.
// Origem de cada valor: docs/TOKENS_COUNTIFY.md ("identidade" ou "aprovado em 13/11/2026").

export type Size = "xs" | "sm" | "md" | "lg" | "xl";
type BySize<T = number> = Record<Size, T>;

// ---------- letra
export const fontFamily = {
  sans: "Roboto, system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "'Roboto Mono', ui-monospace, Menlo, Consolas, monospace",
} as const;
export const fontWeight = { regular: 400, medium: 500, bold: 700 } as const;
export type FontWeight = (typeof fontWeight)[keyof typeof fontWeight];
/** Nada abaixo de 13. */
export const fontSize: BySize = { xs: 13, sm: 15, md: 17, lg: 20, xl: 22 };
/** Espaço entre letras do rótulo em maiúsculas (overline), em em. Origem: 0.1.0. */
export const overlineTracking = 0.08;
/** Texto de 13 a 17: 1,4. Títulos e números têm a sua em `headings`. */
export const lineHeight = 1.4;
export const headings = {
  /** título das telas de aba no celular (Painel, Análises, Avisos, Ajustes) */
  tabTitle: { fontSize: 32, lineHeight: 1.15, fontWeight: 700 },
  /** título da página no computador */
  pageTitle: { fontSize: 28, lineHeight: 1.2, fontWeight: 700 },
  /** título das telas internas no celular */
  screenTitle: { fontSize: 22, lineHeight: 1.2, fontWeight: 700 },
  section: { fontSize: 20, lineHeight: 1.25, fontWeight: 700 },
  /** título de uma parte dentro de outra (a linha aberta de uma tabela, um cartão): o peso do texto, em negrito */
  subsection: { fontSize: 17, lineHeight: 1.3, fontWeight: 700 },
  /** número de indicador, com algarismos de mesma largura */
  number: { fontSize: 28, lineHeight: 1.15, fontWeight: 700 },
  /** rótulo de seção e eixo de gráfico, em maiúsculas (espaço entre letras: overlineTracking) */
  overline: { fontSize: 13, lineHeight: 1.4, fontWeight: 700 },
} as const satisfies Record<string, { fontSize: number; lineHeight: number; fontWeight: FontWeight }>;

// ---------- espaço e cantos
/** Grade de 4: a chave vezes 4 dá o valor. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 } as const;
export const spacing: BySize = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
/** Espaço das props (gap, spacing…): um tamanho xs–xl ou um degrau da grade de 4 (3 = 12, 5 = 20); 0 = sem espaço. */
export type Spacing = Size | keyof typeof space | 0;
/** O valor em px de um Spacing. */
export const resolveSpacing = (s: Spacing): number => (s === 0 ? 0 : typeof s === "number" ? space[s] : spacing[s]);
/** Margem lateral da tela. */
export const gutter = { mobile: 20, desktop: 24 } as const;
/**
 * Cantos como o GitHub (decisão do dono em 11/12/2026): 3 caixa de marcar e detalhes pequenos, 6 campos, botões e
 * cartões, 12 painéis grandes e topo da folha. Pílula só no selo (`radiusFull`).
 */
export const radius: BySize = { xs: 3, sm: 6, md: 6, lg: 12, xl: 12 };
/** Pílula: só o selo (Badge), escolha do dono em 11/12/2026. */
export const radiusFull = 9999;

// ---------- tamanhos dos componentes (prop size). Botão de ícone e linhas: 44 de toque. Campo e botão md: 40, como o
// GitHub, por decisão do dono em 11/12/2026.
export const touchTarget = 44;
export const controlHeight = {
  button: { xs: 32, sm: 36, md: 40, lg: 44, xl: 48 },
  input: { xs: 32, sm: 36, md: 40, lg: 44, xl: 48 },
} as const satisfies Record<string, BySize>;
export const controlFontSize: BySize = { xs: 13, sm: 15, md: 17, lg: 17, xl: 20 };
export const controlPaddingX: BySize = { xs: 8, sm: 12, md: 12, lg: 16, xl: 16 };
export const iconSize: BySize = { xs: 16, sm: 18, md: 22, lg: 28, xl: 32 };
export const avatarSize: BySize = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 };
export const listRowHeight = 64;
/** Interruptor do mockup (X-DocComponentes): trilho 52 × 32, bolinha de 24 (recuo de 4). */
// pedido do dono em 11/12/2026: o de 52 × 32 do mockup ficava grosseiro nas tabelas
export const switchSize = { width: 36, height: 20, thumb: 14 } as const;
/** Linha compacta de 56: lista com caixas, interruptor e cabeçalho do acordeão (mockup X-DocComponentes e 0.1.0). */
export const compactRowHeight = 56;
/**
 * Densidade compacta (aprovada pelo dono em 15/11/2026): no computador com janela pequena (notebook de 1366 × 768),
 * letras, controles, linhas e margem menores, para a tela caber sem rolar. Vale sozinha pela `media`: em monitor grande
 * fica a escala normal; no celular (abaixo de 768) e na tela de toque (tablet, dobrável), nunca. A fonte mínima continua
 * 13; com mouse, os controles podem ficar abaixo de 44. Aprovados: texto 15/14/13, seção 17, título da página e número 24, botão e campo sm/md 36/40
 * (desde 11/12/2026 iguais aos da escala normal), botão de ícone 36, linha de lista 48 e margem 24. Os demais degraus seguem a mesma proporção.
 */
export const compactDensity = {
  media: "(min-width: 768px) and (max-width: 1600px) and (pointer: fine), (min-width: 768px) and (max-height: 860px) and (pointer: fine)",
  fontSize: { xs: 13, sm: 14, md: 15, lg: 18, xl: 20 },
  headings: { pageTitle: 24, screenTitle: 20, section: 17, subsection: 15, number: 24 },
  controlHeight: {
    button: { xs: 32, sm: 36, md: 40, lg: 44, xl: 48 },
    input: { xs: 32, sm: 36, md: 40, lg: 44, xl: 48 },
  },
  controlFontSize: { xs: 13, sm: 14, md: 15, lg: 15, xl: 17 },
  controlPaddingX: { xs: 8, sm: 12, md: 12, lg: 16, xl: 16 },
  touchTarget: 36,
  listRowHeight: 48,
  compactRowHeight: 44,
  gutterDesktop: 24,
} as const satisfies {
  media: string;
  fontSize: BySize;
  headings: Partial<Record<keyof typeof headings, number>>;
  controlHeight: Record<keyof typeof controlHeight, BySize>;
  controlFontSize: BySize;
  controlPaddingX: BySize;
  touchTarget: number;
  listRowHeight: number;
  compactRowHeight: number;
  gutterDesktop: number;
};

/**
 * Janela baixa (notebook com Windows a 125%, celular deitado): barra de cima e margem menores, em qualquer densidade.
 * Aprovada em 03/12/2026.
 */
export const shortWindow = { media: "(min-width: 600px) and (max-height: 700px)", headerHeight: 48, gutterDesktop: 16 } as const;

/**
 * Largura máxima do conteúdo (Container size), aprovada em 03/12/2026: sm 560 (bloco de campos), md 720 (ficha de uma
 * coluna), lg 1120 (ficha com coluna lateral), xl 1320 (página inteira, como o Início).
 */
export const contentWidth = { sm: 560, md: 720, lg: 1120, xl: 1320 } as const;

/** A moldura do computador do AppShell (menu no topo ou do lado); fora dela, abas embaixo. Para o useMediaQuery. */
export const appShellDesktopMedia = "(min-width: 600px) and (min-height: 480px), (min-width: 600px) and (pointer: fine)";

/** Alerta no centro (mockup W-Confirmar): 440 de largura. */
export const dialogWidth = 440;
/** Alça da folha que sobe (mockup, telas M- com folha): 36 × 4, na cor da borda forte. */
export const sheetHandle = { width: 36, height: 4 } as const;
/** Painel lateral no computador (a folha vira painel a partir de 768). */
export const sidePanelWidth = 380;

// ---------- cabeçalho de página, ajuda e chip de filtro (mockup, telas W-* e X-DocComponentes)
/** Altura mínima do cabeçalho de tela no celular, com o voltar (mockup, telas M- com Voltar). */
export const screenHeaderHeight = 60;
/** Espaço entre letras do título da página no computador (mockup, h1 das telas W-*), em em. */
export const pageTitleTracking = -0.01;
/** Ícone do "?" de ajuda (mockup X-DocComponentes, "Botão de ícone e ajuda"). */
export const helpIconSize = 20;
/** Seta do chip de filtro (mockup X-DocComponentes, "Chip de filtro"). */
export const filterChipChevronSize = 14;

// ---------- AppShell (mockup, telas W-* e M-*): cabeçalho de 64 no computador, com ícone de 20 no menu; no celular,
// abas embaixo com itens de 56 e ícone de 24. O menu lateral de 264 foi aprovado em 03/12/2026; o recolhido passou de 72
// a 78 para o ícone (22) ficar no meio sem sair do x de aberto: margem 12 + recuo do item 16, dos dois lados.
export const appShell = { headerHeight: 64, tabItemHeight: 56, tabIconSize: 24, menuIconSize: 20, sidebarWidth: 264, sidebarCollapsedWidth: 78 } as const;

// ---------- calendário (mockup M-Periodo): o dia é um círculo de 40
export const calendar = { daySize: 40 } as const;

// ---------- gráficos (mockup W-Hoje, W-Comparar, W-Montar, M-Montar, W-Analises; divergências web × celular: vale a web,
// escolha de 13/11/2026). Os marcados "a confirmar" são de tipos que a identidade não desenha (aprovados em 13/11/2026).
export const chart = {
  /** área do gráfico de linha (W-Hoje): rótulos do y em 44 (64 com "R$ 25 mil", M-Montar), topo 16, base 28 do pé */
  padding: { left: 44, leftWide: 64, top: 16, bottom: 28 },
  /** o primeiro e o último ponto entram 8 na área; o rótulo do y fica 8 antes dela */
  inset: 8,
  /** do eixo x à linha de base do rótulo: 22 na linha (W-Hoje), 14 nas barras (W-Comparar) */
  labelBaseline: { line: 22, bar: 14 },
  stroke: { series: 3, line: 2, now: 1.5, grid: 1 },
  dash: { forecast: "5 5", partial: "1 6", now: "3 3", waiting: "4 4" },
  point: { radius: 4, scatter: 5, ring: 2 },
  /** barras (W-Comparar): canto 2, 4 entre elas, 16 do pé ao eixo */
  bar: { radius: 2, gap: 4, bottom: 16 },
  /** barra deitada do ranking (canto = metade da altura) e a marca de referência */
  barList: { height: 8, tick: 2, overhang: 4 },
  /** hachura da lacuna: quadro de 7 girado 45°, traço de 3 */
  hatch: { size: 7, stroke: 3 },
  heatmap: { cellHeight: 20, radius: 3, labelWidth: 32, swatch: { width: 16, height: 12, radius: 2 }, levels: [0.18, 0.36, 0.54, 0.76, 1] },
  /** barra de conversão (W-Indicadores) */
  funnel: { height: 16 },
  /** amostras da legenda: linha de 20 × 8 e quadrado de 12 com canto 2 */
  legend: { lineWidth: 20, lineHeight: 8, square: 12 },
  /** alturas padrão: linha (W-Datas), barras pequenas (W-Comparar), dispersão (M-Montar) */
  height: { line: 300, bar: 96, scatter: 186 },
  /** a confirmar com o design: área, pizza, rosca, radar e minigráfico */
  areaOpacity: 0.18,
  sliceGap: 2,
  sparklineHeight: 40,
  pieSize: 200,
  /** a confirmar: série 1, 2, 3, 4 (degraus da escala azul) no claro e no escuro */
  seriesShades: { light: [6, 4, 2, 8], dark: [3, 5, 1, 4] },
} as const;

// ---------- busca rápida (Spotlight): a largura do seletor de estabelecimento (mockup W-Seletor)
export const spotlightWidth = 460;
/** O botão de busca da barra de cima (aprovado em 03/12/2026). */
export const spotlightTriggerWidth = 440;

// ---------- Marquee (aprovado em 13/11/2026): corre a 50 px por segundo
export const marqueeSpeed = 50;

// ---------- sombras: só o anel em xs–md; a sombra da identidade em lg e xl (menus, popover, painel lateral, modal)
export type ShadowKind = "ring" | "raised";
export const shadows: BySize<ShadowKind> = { xs: "ring", sm: "ring", md: "ring", lg: "raised", xl: "raised" };
/** Sombra elevada: 0 16px 40px na cor do modo, sempre com o anel por cima. */
export const raisedShadow = {
  offsetY: 16,
  blur: 40,
  color: { light: "rgba(24, 42, 66, 0.16)", dark: "rgba(0, 0, 0, 0.35)" },
} as const;

// ---------- estados (0.1.0): apagado, véu do hover (web) e opacidade ao tocar (celular)
export const state = { disabledOpacity: 0.4, hoverVeil: "rgb(127 127 127 / 0.1)", pressedOpacity: 0.8, pulseOpacity: 0.5, scrimOpacity: 0.72 } as const;

// ---------- "Carregando" do mockup (X-DocEstados): os três blocos do cartão de número (rótulo, número e variação)
export const skeletonStat = {
  label: { width: 96, height: 16 },
  value: { width: 140, height: 32 },
  detail: { width: 112, height: 16 },
} as const;

// ---------- anel e semicírculo de progresso (aprovado em 13/11/2026): espessura = 1/5 do tamanho, como o anel da marca
export const ringProgress = { size: 120, semicircleSize: 200, thicknessRatio: 0.2 } as const;

// ---------- linhas (mockup X-DocComponentes): fina (contorno, divisória) e grossa (escolhido, tracejado)
export const borderWidth = { thin: 1, thick: 1.5 } as const;

// ---------- girador (0.1.0): o traço; o tamanho é o do ícone (iconSize)
/** Traço do girador, em fração do tamanho: a do círculo do logo (5,86 de traço para 26,96 de diâmetro). */
export const loaderStroke = 0.22;

// ---------- camadas
export const zIndex = { base: 0, sticky: 10, app: 100, overlay: 200, dropdown: 300, notification: 400, tooltip: 500, max: 9999 } as const;

// ---------- movimento (em ms). Com "reduzir movimento" ligado, tudo vira 0.
// notification: o aviso rápido some sozinho em 4 s (0.1.0, Toast)
export const duration = { fast: 120, base: 150, slow: 200, slower: 320, spin: 800, spinSlow: 1200, step: 80, trace: 440, pulse: 1400, notification: 4000 } as const;
export const easing = { out: "ease-out", inOut: "ease-in-out", linear: "linear", draw: "cubic-bezier(0.65, 0, 0.35, 1)" } as const;
/** Quanto o Transition desloca (slide, em px) e de quanto cresce (scale); aprovado em 13/11/2026. */
export const transition = { slide: space[2], scale: 0.95 } as const;

// ---------- anel de foco (teclado): linha na cor accent; aprovado em 13/11/2026
export const focusRing = { width: 2, offset: 2 } as const;

// ---------- pontos de quebra: xs = dobrável aberto (moldura com menu); sm = layout de computador; md = tablet deitado e
// notebook a 125%; lg = menu com texto; xl = fim da densidade compacta
export const breakpoints = { xs: 600, sm: 768, md: 1024, lg: 1280, xl: 1600 } as const;
/** Valor por ponto de quebra: base (celular), sm (a partir de 768) e lg (a partir de 1280); o que falta herda o menor. */
export type Responsive<T extends string | number> = T | { base: T; sm?: T | undefined; lg?: T | undefined };
