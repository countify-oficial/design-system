// Os níveis do calendário (dias → meses → anos), iguais na web e no celular: só o desenho fica em Calendar(.native).tsx.
import { useState } from "react";
import type { CalendarBaseProps, useCalendar } from "./useCalendar";
import { addDays, addMonths, outOfBounds, startOfMonth } from "./utils";

/** "month": os dias do mês; "year": os 12 meses do ano; "decade": 12 anos (a grade 3×4 cheia, de 12 em 12: 2016 a 2027). */
export type CalendarLevel = "month" | "year" | "decade";

export interface CalendarLevelProps {
  /** Em que nível o calendário abre: "month" (os dias, padrão), "year" (os meses) ou "decade" (os anos; bom para a data de nascimento). */
  defaultLevel?: CalendarLevel | undefined;
  /** Até onde o título sobe ao clicar. Padrão "decade"; "month" desliga a troca (o título deixa de ser botão). */
  maxLevel?: CalendarLevel | undefined;
}

/** Uma casa da grade de meses ou de anos. */
export interface CalendarLevelCell {
  /** Mês como ano × 12 + mês (nível "year") ou o ano (nível "decade"). */
  key: number;
  /** "dez" ou "2026". */
  text: string;
  /** "dez (dezembro de 2026)" ou "2026": começa pelo texto à vista (controle por voz) e diz o mês inteiro ao leitor de tela. */
  label: string;
  disabled: boolean;
  /** O mês (ou ano) do valor escolhido (no período, o do início ou o do fim). */
  selected: boolean;
  today: boolean;
}

const NIVEIS: readonly CalendarLevel[] = ["month", "year", "decade"];

/** O nível à vista, as 12 casas, as setas, o título e o teclado das grades de mês e de ano. */
export function useCalendarLevel(c: ReturnType<typeof useCalendar>, p: CalendarLevelProps & Pick<CalendarBaseProps, "minDate" | "maxDate" | "excludeDate">) {
  const { minDate, maxDate, excludeDate } = p;
  const teto = NIVEIS.indexOf(p.maxLevel ?? "decade");
  const [nivel, setNivel] = useState<CalendarLevel>(NIVEIS[Math.min(NIVEIS.indexOf(p.defaultLevel ?? "month"), teto)] ?? "month");
  const [foco, setFoco] = useState<number | null>(null);
  const meses = nivel === "year";
  const ano = c.mes.getFullYear();
  const chaveDe = (d: Date) => (meses ? d.getFullYear() * 12 + d.getMonth() : d.getFullYear());
  const inicio = meses ? ano * 12 : Math.floor(ano / 12) * 12;
  const atual = chaveDe(c.mes);
  const min = minDate ? chaveDe(minDate) : -Infinity;
  const max = maxDate ? chaveDe(maxDate) : Infinity;
  const comeco = (k: number) => (meses ? new Date(Math.floor(k / 12), k % 12, 1) : new Date(k, 0, 1));
  // apagada se nenhum dia dela se escolhe (para no primeiro dia livre)
  const bloqueada = (k: number) => {
    if (k < min || k > max) return true;
    if (!excludeDate) return false;
    const fim = meses ? new Date(Math.floor(k / 12), (k % 12) + 1, 1) : new Date(k + 1, 0, 1);
    for (let d = comeco(k); d < fim; d = addDays(d, 1)) if (!outOfBounds(d, minDate, maxDate) && !excludeDate(d)) return false;
    return true;
  };
  const fmtTexto = new Intl.DateTimeFormat(c.locale, meses ? { month: "short" } : { year: "numeric" });
  const fmtNome = new Intl.DateTimeFormat(c.locale, meses ? { month: "long", year: "numeric" } : { year: "numeric" });
  const hoje = chaveDe(new Date());
  const escolhidas = c.valor.filter((d): d is Date => d !== null).map(chaveDe);
  const casas: CalendarLevelCell[] = Array.from({ length: nivel === "month" ? 0 : 12 }, (_, i) => {
    const k = inicio + i;
    // "dez." vira "dez", como no protótipo
    const text = fmtTexto.format(comeco(k)).replace(/\.$/, "");
    return { key: k, text, label: meses ? `${text} (${fmtNome.format(comeco(k))})` : text, disabled: bloqueada(k), selected: escolhidas.includes(k), today: k === hoje };
  });
  const livres = casas.filter((x) => !x.disabled);
  // o mês (ou ano) à vista só recebe o foco; o preenchimento é do valor
  const focoKey = (livres.find((x) => x.key === foco) ?? livres.find((x) => x.key === atual) ?? livres.find((x) => x.selected) ?? livres[0])?.key ?? null;
  const fmtAno = new Intl.DateTimeFormat(c.locale, { year: "numeric" });
  const titulo = nivel === "month" ? c.titulo : meses ? fmtAno.format(c.mes) : `${fmtAno.format(new Date(inicio, 0, 1))} – ${fmtAno.format(new Date(inicio + 11, 0, 1))}`;
  /** Leva o calendário ao mês de d, sem passar de minDate e maxDate. */
  const irPara = (d: Date) => {
    let alvo = startOfMonth(d);
    if (minDate && alvo < startOfMonth(minDate)) alvo = startOfMonth(minDate);
    if (maxDate && alvo > maxDate) alvo = startOfMonth(maxDate);
    c.irMes((alvo.getFullYear() - ano) * 12 + alvo.getMonth() - c.mes.getMonth());
  };
  // andar só troca o ano à vista; o mês à vista muda ao escolher
  const anoDe = (k: number) => new Date(meses ? Math.floor(k / 12) : k, c.mes.getMonth(), 1);
  /** Leva o foco a k; se k está bloqueada, segue de `passo` em `passo` até uma livre (para no limite e não sai do lugar). */
  const mover = (k: number, passo: number) => {
    let alvo = Math.min(Math.max(k, min), max);
    // shortcut: sem minDate/maxDate a busca para em 120 casas (10 anos de meses); basta para os excludeDate de verdade
    for (let i = 0; bloqueada(alvo) && i < 120; i++) alvo += passo;
    if (bloqueada(alvo)) return;
    setFoco(alvo);
    if (alvo < inicio || alvo >= inicio + 12) irPara(anoDe(alvo));
  };
  const subir = NIVEIS.indexOf(nivel) < teto ? () => {
    setFoco(null);
    setNivel(meses ? "decade" : "year");
  } : undefined;
  const escolher = (k: number) => {
    if (bloqueada(k)) return;
    setFoco(null);
    irPara(meses ? comeco(k) : anoDe(k));
    setNivel(meses ? "month" : "year");
  };
  /** Esc: desce um nível (meses → dias, anos → meses). Devolve se tratou. */
  const voltar = (): boolean => {
    if (nivel === "month") return false;
    setFoco(null);
    setNivel(meses ? "month" : "year");
    return true;
  };
  /** As teclas das grades de mês e de ano. Devolve se tratou a tecla. */
  const teclar = (tecla: string): boolean => {
    if (focoKey === null) return false;
    // [destino, passo para pular as bloqueadas]: as setas seguem na mesma direção; Home e End entram na grade
    const destinos: Record<string, [number, number]> = {
      ArrowLeft: [focoKey - 1, -1], ArrowRight: [focoKey + 1, 1], ArrowUp: [focoKey - 3, -3], ArrowDown: [focoKey + 3, 3],
      PageUp: [focoKey - 12, -1], PageDown: [focoKey + 12, 1], Home: [inicio, 1], End: [inicio + 11, -1],
    };
    const destino = destinos[tecla];
    if (destino) mover(...destino);
    else if (tecla === "Enter" || tecla === " ") escolher(focoKey);
    else return false;
    return true;
  };
  const salto = meses ? 12 : 144;
  return {
    nivel,
    titulo,
    /** O nome do botão do título (undefined: o título não sobe). */
    tituloLabel: subir && (nivel === "month" ? c.messages.chooseMonth : c.messages.chooseYear),
    subir,
    casas,
    focoKey,
    escolher,
    voltar,
    teclar,
    /** As setas: um ano (meses) ou 12 anos (anos) para trás e para a frente. */
    setas: {
      anterior: { label: meses ? c.messages.previousYear : c.messages.previousYears, disabled: inicio - 1 < min, onPress: () => irPara(addMonths(c.mes, -salto)) },
      proximo: { label: meses ? c.messages.nextYear : c.messages.nextYears, disabled: inicio + 12 > max, onPress: () => irPara(addMonths(c.mes, salto)) },
    },
  };
}
