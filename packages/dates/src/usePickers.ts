// O estado dos campos de data, igual na web e no celular: só o desenho fica em Pickers.tsx e Pickers.native.tsx.
import { useControllableState } from "@countify-oficial/hooks";
import { currentDay, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { useState } from "react";
import { toRange, type CalendarBaseProps, type CalendarValueProps } from "./useCalendar";
import { capital, formatDate, formatTime, initialDay, outOfBounds, parseDate, parseTime, sameDay, startOfMonth, type DatesRange, type DateValue } from "./utils";

interface ValorDeData {
  value?: DateValue | undefined;
  defaultValue?: DateValue | undefined;
  onChange?: ((value: DateValue) => void) | undefined;
}

/** DatePicker: o valor, o rascunho da folha (período ou atalhos só valem no "Aplicar") e o mês à vista. */
export function useDatePickerState(p: CalendarBaseProps & CalendarValueProps & { presets?: readonly unknown[] | undefined }) {
  const { today } = useCountifyTheme();
  const periodo = p.type === "range";
  const [valor, setValor] = useControllableState<DatesRange>({
    value: p.value === undefined ? undefined : toRange(p.value),
    defaultValue: toRange(p.defaultValue),
    onChange: (r) => {
      if (p.type === "range") p.onChange?.(r);
      else p.onChange?.(r[0]);
    },
  });
  const [aberto, setAberto] = useState(false);
  const [rascunho, setRascunho] = useState<DatesRange>(valor);
  const [mes, setMes] = useState(() => startOfMonth(valor[0] ?? initialDay(currentDay(today), p.maxDate)));
  return {
    periodo,
    valor,
    aberto,
    rascunho,
    setRascunho,
    mes,
    setMes,
    comRodape: periodo || !!p.presets?.length,
    podeAplicar: !periodo || (!!rascunho[0] && !!rascunho[1]),
    /** Abrir recomeça o rascunho do valor atual. */
    abrir: (v: boolean) => {
      setAberto(v);
      if (!v) return;
      setRascunho(valor);
      setMes(startOfMonth(valor[0] ?? initialDay(currentDay(today), p.maxDate)));
    },
    aplicar: (r: DatesRange) => {
      setValor(r);
      setAberto(false);
    },
    escolherAtalho: (r: DatesRange) => {
      setRascunho(r);
      if (r[0]) setMes(startOfMonth(r[0]));
    },
  };
}

const hhmm = (d: DateValue) => (d ? formatTime(d.getHours(), d.getMinutes()) : "");

/** DateTimePicker: dia e horário no rascunho, aplicados juntos. O horário é o texto do campo: incompleto não aplica. */
export function useDateTimePickerState({ value, defaultValue, onChange, maxDate }: ValorDeData & { maxDate?: Date | undefined }) {
  const { today } = useCountifyTheme();
  const [valor, setValor] = useControllableState<DateValue>({ value, defaultValue: defaultValue ?? null, onChange });
  const [aberto, setAberto] = useState(false);
  const [dia, setDia] = useState<DateValue>(valor);
  const [hora, setHora] = useState(hhmm(valor));
  const [mes, setMes] = useState(() => startOfMonth(valor ?? initialDay(currentDay(today), maxDate)));
  const t = parseTime(hora);
  return {
    texto: valor ? `${formatDate(valor)} ${hhmm(valor)}` : "",
    aberto,
    dia,
    setDia,
    hora,
    setHora,
    mes,
    setMes,
    podeAplicar: !!dia && !!t,
    abrir: (v: boolean) => {
      setAberto(v);
      if (!v) return;
      setDia(valor);
      setHora(hhmm(valor));
      setMes(startOfMonth(valor ?? initialDay(currentDay(today), maxDate)));
    },
    aplicar: () => {
      if (!dia || !t) return;
      setValor(new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), t.h, t.m));
      setAberto(false);
    },
  };
}

const invalida = (d: DateValue) => !!d && Number.isNaN(d.getTime());
const mesmaData = (a: DateValue, b: DateValue) => a === b || sameDay(a, b) || (invalida(a) && invalida(b));
const escrita = (d: DateValue) => (d && !invalida(d) ? formatDate(d) : "");

/**
 * DateInput: o texto com máscara segue o valor. O que a pessoa escreveu nunca some calado, e só o campo apagado vira
 * null: o dia que não existe ou está incompleto vira uma data inválida, para o app saber que há o que corrigir.
 */
export function useDateInputState({ value, defaultValue, onChange, minDate, maxDate, excludeDate }: ValorDeData & CalendarBaseProps) {
  const messages = useMessages();
  const [valor, setValor] = useControllableState<DateValue>({ value, defaultValue: defaultValue ?? null, onChange });
  const [texto, setTexto] = useState(escrita(valor));
  const [visto, setVisto] = useState<DateValue>(valor);
  // só o que a pessoa digitou é conferido: o valor que já veio fora do limite não acusa erro sozinho
  const [digitado, setDigitado] = useState(false);
  const [saiu, setSaiu] = useState(false);
  const completo = texto.length === 10;
  const lida = texto ? ((completo && parseDate(texto)) || new Date(NaN)) : null;
  const mostrar = (d: DateValue) => {
    setTexto(escrita(d));
    setDigitado(false);
  };
  // o valor mudou por fora: o texto acompanha
  if (!mesmaData(visto, valor)) {
    setVisto(valor);
    if (!mesmaData(lida, valor)) mostrar(valor);
  }

  const problema = () => {
    // o campo que volta à tela com a data errada: o texto se perdeu, o erro não
    if (!texto) return invalida(valor) ? messages.invalidDate : undefined;
    if (!digitado || !lida) return undefined;
    if (!completo) return messages.incompleteDate;
    if (invalida(lida)) return messages.invalidDate;
    if (minDate && outOfBounds(lida, minDate)) return capital(messages.fromDate(formatDate(minDate)));
    if (maxDate && outOfBounds(lida, null, maxDate)) return capital(messages.untilDate(formatDate(maxDate)));
    return excludeDate?.(lida) ? messages.unavailableDate : undefined;
  };
  const erro = problema();
  return {
    /** O dia, para o calendário: null também com o texto errado. */
    dia: invalida(valor) ? null : valor,
    texto,
    /** O que está errado no texto, já durante a digitação: é o que impede o formulário de enviar. */
    erro,
    /** O erro à vista: o texto incompleto só acusa depois de sair do campo. Com `erro`, o do app espera: ele não pisca no meio da digitação. */
    erroVisivel: texto && !completo && !saiu ? undefined : erro,
    acusar: () => setSaiu(true),
    escolher: (d: DateValue) => {
      mostrar(d);
      setValor(d);
    },
    digitar: (m: string, raw: string) => {
      setTexto(m);
      setDigitado(true);
      setSaiu(false);
      const d = raw.length === 0 ? null : ((raw.length === 8 && parseDate(m)) || new Date(NaN));
      if (!mesmaData(d, valor)) setValor(d);
    },
    sair: () => {
      setSaiu(true);
      // o app recusou o dia (ou o vazio): volta o que vale
      if (!invalida(lida) && !mesmaData(lida, valor)) mostrar(valor);
    },
  };
}

/** TimeInput: o texto com máscara segue o valor; só avisa a hora completa e válida ("08:05"), ou "" ao apagar. */
export function useTimeInputState({ value, defaultValue, onChange }: { value?: string | undefined; defaultValue?: string | undefined; onChange?: ((value: string) => void) | undefined }) {
  const [valor, setValor] = useControllableState({ value, defaultValue: defaultValue ?? "", onChange });
  const [texto, setTexto] = useState(valor);
  const [visto, setVisto] = useState(valor);
  if (visto !== valor) {
    setVisto(valor);
    setTexto(valor);
  }
  return {
    texto,
    digitar: (m: string, raw: string) => {
      setTexto(m);
      const t = parseTime(m);
      if (raw.length === 4 && t) {
        const novo = formatTime(t.h, t.m);
        setVisto(novo);
        setValor(novo);
      } else if (raw.length === 0) {
        setVisto("");
        setValor("");
      }
    },
    sair: () => setTexto(valor),
  };
}
