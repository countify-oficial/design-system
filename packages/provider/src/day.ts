const chaveDoDia = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** "2026-12-24" vira a meia-noite daquele dia no relógio do aparelho, sem fuso no meio; o que não é um dia vira null. */
export function parseDay(texto: string | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return chaveDoDia(d) === texto ? d : null;
}

/** Hoje: o `today` do provider (`useCountifyTheme().today`) ou, sem ele, o relógio do aparelho. */
export const currentDay = (today?: string): Date => parseDay(today) ?? new Date();

/** Os itens de um mesmo dia, com o nome do dia. */
export interface DayGroup<T> {
  /** O dia, como "2026-11-18" (hora local). */
  key: string;
  /** "hoje", "ontem" ou a data por extenso ("12 de novembro"; com o ano se não for o deste ano). */
  label: string;
  items: T[];
}

export interface GroupByDayOptions {
  /** Idioma da data por extenso. Padrão: pt-BR. */
  locale?: string | undefined;
  /** Nome do grupo de hoje (o texto do provider). Padrão: "hoje". */
  today?: string | undefined;
  /** Nome do grupo de ontem. Padrão: "ontem". */
  yesterday?: string | undefined;
  /** O agora. Padrão: o relógio do aparelho; para o dia do provider, passe `currentDay(today)`. */
  now?: Date | undefined;
}

/** Junta os itens por dia do calendário local, na ordem em que chegam (a lista dos Avisos: Hoje, Ontem, 12 de novembro). */
export function groupByDay<T>(
  items: readonly T[],
  dateOf: (item: T) => Date,
  { locale = "pt-BR", today = "hoje", yesterday = "ontem", now = new Date() }: GroupByDayOptions = {},
): DayGroup<T>[] {
  const ontem = new Date(now);
  ontem.setDate(now.getDate() - 1);
  const nomes: Record<string, string> = { [chaveDoDia(now)]: today, [chaveDoDia(ontem)]: yesterday };
  const grupos = new Map<string, DayGroup<T>>();
  for (const item of items) {
    const d = dateOf(item);
    const key = chaveDoDia(d);
    let grupo = grupos.get(key);
    if (!grupo) {
      const ano = d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" as const };
      const label = nomes[key] ?? d.toLocaleDateString(locale, { day: "numeric", month: "long", ...ano });
      grupos.set(key, (grupo = { key, label, items: [] }));
    }
    grupo.items.push(item);
  }
  return [...grupos.values()];
}
