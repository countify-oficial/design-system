import { currentDay, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import type { Tone } from "@countify-oficial/tokens";
import { addDays, formatDate, formatRange } from "./utils";

/** Um período numa raia: o preço que valeu, a promoção, o que espera aprovação. */
export interface DateLanesBar {
  /** Identificador único na raia (a chave na lista). */
  id: string | number;
  /** O primeiro dia (data local); null começa antes do que está à vista. */
  start: Date | null;
  /** O último dia, inclusive; null não tem fim. */
  end: Date | null;
  /** O texto da barra ("10,99 · −15%"); a barra estreita corta com reticências e a dica mostra inteiro. */
  title: string;
  /** Tom: gray, accent, up, down ou warn. Padrão: gray. */
  color?: Tone | undefined;
  /** light: fundo claro; outline: com contorno; dashed: contorno tracejado (o que ainda não vale). Padrão: light. */
  variant?: "light" | "outline" | "dashed" | undefined;
}

/** Um acontecimento num dia: o ponto na raia, com o texto embaixo quando cabe. */
export interface DateLanesMark {
  /** Identificador único na raia (a chave na lista). */
  id: string | number;
  /** O dia (data local); a hora não conta. */
  date: Date;
  /** O texto ("12,99 · Sistema"); os do mesmo dia ficam juntos num ponto. */
  title: string;
  /** Tom do ponto. Padrão: gray. */
  color?: Tone | undefined;
}

/** Uma raia: o nome à esquerda e barras ou pontos. */
export interface DateLane {
  /** Identificador único da raia. */
  id: string | number;
  /** O nome da raia ("Preço", "Promoção"). */
  label: string;
  /** Os períodos da raia. */
  bars?: readonly DateLanesBar[] | undefined;
  /** Os pontos da raia; com eles, a raia fica mais alta para o texto. */
  marks?: readonly DateLanesMark[] | undefined;
}

/** O que serve às duas plataformas. */
export interface DateLanesBaseProps {
  /** As raias, de cima para baixo. */
  lanes: readonly DateLane[];
  /** O primeiro dia à vista. */
  start: Date;
  /** Quantos dias ficam à vista. Padrão: 21 (três semanas). */
  days?: number | undefined;
  /** Com ela, as setas andam `days` dias para trás ou para a frente e passam o novo primeiro dia. Sem ela, não há setas. */
  onStartChange?: ((start: Date) => void) | undefined;
  /** O dia da linha "Hoje". Padrão: hoje (o do provider ou, sem ele, o do aparelho); null tira a linha. */
  today?: Date | null | undefined;
  /** O título. Padrão: o período à vista ("10 a 31 de dezembro"). */
  title?: string | undefined;
}

const UM_DIA = 864e5;
/** O número do dia, sem hora nem horário de verão. */
const numero = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / UM_DIA);

/** "10 a 31 de dezembro", "28 de dezembro a 18 de janeiro" ou, em anos diferentes, com o ano nos dois. */
export function formatPeriod(inicio: Date, fim: Date, locale = "pt-BR"): string {
  const mesmoAno = inicio.getFullYear() === fim.getFullYear();
  const longo = new Intl.DateTimeFormat(locale, mesmoAno ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" });
  if (mesmoAno && inicio.getMonth() === fim.getMonth()) return `${inicio.getDate()} a ${longo.format(fim)}`;
  return `${longo.format(inicio)} a ${longo.format(fim)}`;
}

/** As posições (em % da largura) das barras, dos pontos, das datas do eixo e de hoje. */
export function useDateLanes(p: DateLanesBaseProps) {
  const { locale, today } = useCountifyTheme();
  const messages = useMessages();
  const dias = Math.max(1, Math.round(p.days ?? 21));
  const zero = numero(p.start);
  const pos = (d: Date) => numero(d) - zero;
  const pct = (i: number) => (i / dias) * 100;
  const hoje = p.today === undefined ? currentDay(today) : p.today;
  const hojeEm = hoje && pos(hoje) >= 0 && pos(hoje) < dias ? pct(pos(hoje) + 0.5) : null;
  const passo = Math.max(1, Math.round(dias / 7));
  // o texto do ponto pede uns dias de folga dos vizinhos; sem ela, o texto fica na dica
  const folga = Math.max(2, Math.round(dias / 4));

  const periodo = (b: DateLanesBar) => {
    if (b.start && b.end) return formatRange([b.start, b.end], locale);
    if (b.start) return messages.fromDate(formatDate(b.start, locale));
    if (b.end) return messages.untilDate(formatDate(b.end, locale));
    return "";
  };

  return {
    dias,
    messages,
    titulo: p.title ?? formatPeriod(p.start, addDays(p.start, dias - 1), locale),
    hojeEm,
    /** "Hoje", com a inicial maiúscula. */
    hojeTexto: messages.today.charAt(0).toUpperCase() + messages.today.slice(1),
    eixo: Array.from({ length: Math.ceil(dias / passo) }, (_, k) => ({ key: k * passo, left: pct(k * passo + 0.5), label: String(addDays(p.start, k * passo).getDate()) })),
    anterior: () => p.onStartChange?.(addDays(p.start, -dias)),
    proximo: () => p.onStartChange?.(addDays(p.start, dias)),
    /** As barras que aparecem, cortadas nas bordas. */
    barras: (lane: DateLane) =>
      (lane.bars ?? []).flatMap((bar) => {
        const a = bar.start ? pos(bar.start) : -Infinity;
        const z = bar.end ? pos(bar.end) + 1 : Infinity;
        // escrita assim, a barra com data inválida (NaN: a que ainda se digita) também fica de fora
        if (!(z > 0 && a < dias && z > a)) return [];
        const [de, ate] = [Math.max(a, 0), Math.min(z, dias)];
        return [{ bar, left: pct(de), width: pct(ate) - pct(de), cortadaAntes: a < 0, cortadaDepois: z > dias, periodo: periodo(bar) }];
      }),
    /** Os pontos à vista, um por dia, com o texto embaixo quando há folga dos vizinhos. */
    pontos: (lane: DateLane) => {
      const porDia = new Map<number, DateLanesMark[]>();
      for (const m of lane.marks ?? []) {
        const i = pos(m.date);
        if (i >= 0 && i < dias) porDia.set(i, [...(porDia.get(i) ?? []), m]);
      }
      const ordem = [...porDia.keys()].sort((x, y) => x - y);
      return ordem.map((i, k) => {
        const marcas = porDia.get(i) ?? [];
        const antes = ordem[k - 1];
        const depois = ordem[k + 1];
        return {
          key: i,
          left: pct(i + 0.5),
          data: formatDate(addDays(p.start, i), locale),
          marcas,
          color: marcas.find((m) => m.color)?.color ?? "gray",
          comTexto: (antes === undefined || i - antes >= folga) && (depois === undefined || depois - i >= folga),
          // no último quarto, o texto cresce para a esquerda e não passa da borda
          fim: i >= dias * 0.75,
        };
      });
    },
  };
}
