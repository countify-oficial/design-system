import { ActionIcon, Button, Icon, InputBase, MaskInput, Popover, UnstyledButton, type InputBaseOwnProps, type MaskInputProps } from "@countify-oficial/core";
import { useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { useEffect, useImperativeHandle, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Calendar } from "./Calendar";
import { toRange, type CalendarBaseProps, type CalendarValueProps } from "./useCalendar";
import type { CalendarLevelProps } from "./useCalendarLevel";
import { useDateInputState, useDatePickerState, useDateTimePickerState, useTimeInputState } from "./usePickers";
import { formatRange, sameRange, type DatesRange, type DateValue } from "./utils";
import classes from "./Pickers.module.css";

/** As props do campo (rótulo, descrição, erro, tamanho…). */
export type DateFieldProps = Omit<InputBaseOwnProps, "rightSection" | "rightSectionPointerEvents"> & {
  placeholder?: string | undefined;
  disabled?: boolean | undefined;
  name?: string | undefined;
  "aria-label"?: string | undefined;
};

export interface DatePreset {
  label: string;
  value: DateValue | DatesRange;
}

const cx = (...c: (string | undefined)[]) => c.filter(Boolean).join(" ");

/** As props sem as chaves do valor e do calendário: o resto vai para o campo. */
function semChaves<T extends object, K extends keyof T>(o: T, chaves: readonly K[]): Omit<T, K> {
  const fora: readonly PropertyKey[] = chaves;
  return Object.fromEntries(Object.entries(o).filter(([k]) => !fora.includes(k))) as Omit<T, K>;
}
const DO_CALENDARIO = ["value", "defaultValue", "onChange", "month", "defaultMonth", "onMonthChange", "minDate", "maxDate", "excludeDate", "firstDayOfWeek", "defaultLevel", "maxLevel"] as const;
const nomeDe = (label: ReactNode, aria: string | undefined) => aria ?? (typeof label === "string" ? label : undefined);

/** O campo de 56 que abre o seletor; dentro, o conteúdo e o rodapé (Cancelar e Aplicar). */
function CampoDoSeletor({
  campo, texto, aberto, setAberto, conteudo, aplicar, podeAplicar,
}: { campo: DateFieldProps; texto: string; aberto: boolean; setAberto: (v: boolean) => void; conteudo: ReactNode; aplicar?: (() => void) | undefined; podeAplicar?: boolean | undefined }) {
  const messages = useMessages();
  const { classNames, disabled, ...resto } = campo;
  return (
    <Popover opened={aberto && !disabled} onChange={setAberto} position="bottom-start" trapFocus>
      <Popover.Target>
        <InputBase
          size="xl"
          {...resto}
          component="input"
          // abre um seletor: o padrão "date picker combobox" do WAI-ARIA (textbox não aceita aria-expanded)
          role="combobox"
          readOnly
          disabled={disabled}
          value={texto}
          onChange={(_e: ChangeEvent<HTMLInputElement>) => undefined}
          rightSection={<span className={classes["icon"]}><Icon name="calendar" /></span>}
          rightSectionPointerEvents="none"
          classNames={{ ...classNames, input: cx(classes["trigger"], classNames?.input) }}
        />
      </Popover.Target>
      <Popover.Dropdown aria-label={nomeDe(campo.label, campo["aria-label"])}>
        {conteudo}
        {aplicar && (
          <div className={classes["footer"]}>
            <Button variant="outline" onClick={() => setAberto(false)}>{messages.cancel}</Button>
            <Button disabled={podeAplicar === false} onClick={aplicar}>{messages.apply}</Button>
          </div>
        )}
      </Popover.Dropdown>
    </Popover>
  );
}

export type DatePickerProps = DateFieldProps &
  CalendarBaseProps &
  CalendarLevelProps &
  CalendarValueProps & {
    /** Atalhos ("Hoje", "Últimos 7 dias"…): chips no celular, lista ao lado do calendário a partir de 768. */
    presets?: DatePreset[] | undefined;
    /** Como o valor aparece no campo. Padrão: "01/11/2026" ou "22/10 a 31/10/2026". */
    valueFormat?: ((value: DatesRange) => string) | undefined;
  };

/**
 * Campo que abre o calendário. Um dia: escolher fecha. Período ou atalhos: escolhe no rascunho e "Aplicar" fecha e
 * aplica (a regra da folha de período do mockup).
 */
export function DatePicker(props: DatePickerProps) {
  const p = useComponentProps("DatePicker", {}, props);
  const { locale } = useCountifyTheme();
  const { minDate, maxDate, excludeDate, firstDayOfWeek, defaultLevel, maxLevel, presets, valueFormat } = p;
  const campo = semChaves(p, [...DO_CALENDARIO, "type", "presets", "valueFormat"]);
  const { periodo, valor, aberto, abrir, rascunho, setRascunho, mes, setMes, comRodape, podeAplicar, aplicar, escolherAtalho } = useDatePickerState(p);
  const limites = { minDate, maxDate, excludeDate, firstDayOfWeek, defaultLevel, maxLevel, month: mes, onMonthChange: setMes };
  return (
    <CampoDoSeletor
      campo={campo}
      texto={valueFormat ? valueFormat(valor) : formatRange(valor, locale)}
      aberto={aberto}
      setAberto={abrir}
      aplicar={comRodape ? () => aplicar(rascunho) : undefined}
      podeAplicar={podeAplicar}
      conteudo={
        <div className={classes["body"]}>
          {presets && presets.length > 0 && (
            <div className={classes["presets"]}>
              {presets.map((pr) => (
                <UnstyledButton
                  key={pr.label}
                  className={classes["preset"]}
                  aria-pressed={sameRange(toRange(pr.value), rascunho)}
                  onClick={() => escolherAtalho(toRange(pr.value))}
                >
                  {pr.label}
                </UnstyledButton>
              ))}
            </div>
          )}
          {periodo ? (
            <Calendar className={classes["calendar"]} {...limites} type="range" value={rascunho} onChange={setRascunho} />
          ) : (
            <Calendar className={classes["calendar"]} {...limites} value={rascunho[0]} onChange={(d) => (comRodape ? setRascunho([d, null]) : aplicar([d, null]))} />
          )}
        </div>
      }
    />
  );
}

export type DateTimePickerProps = DateFieldProps &
  CalendarBaseProps &
  CalendarLevelProps & {
    /** O dia e a hora. */
    value?: DateValue | undefined;
    defaultValue?: DateValue | undefined;
    onChange?: ((value: DateValue) => void) | undefined;
  };

/** Campo de dia e hora: o calendário e o horário (24 h), aplicados juntos. */
export function DateTimePicker(props: DateTimePickerProps) {
  const messages = useMessages();
  const p = useComponentProps("DateTimePicker", {}, props);
  const { minDate, maxDate, excludeDate, firstDayOfWeek, defaultLevel, maxLevel } = p;
  const campo = semChaves(p, DO_CALENDARIO);
  const { texto, aberto, abrir, dia, setDia, hora, setHora, mes, setMes, podeAplicar, aplicar } = useDateTimePickerState(p);
  return (
    <CampoDoSeletor
      campo={campo}
      texto={texto}
      aberto={aberto}
      setAberto={abrir}
      podeAplicar={podeAplicar}
      aplicar={aplicar}
      conteudo={
        <div>
          <Calendar className={classes["calendar"]} {...{ minDate, maxDate, excludeDate, firstDayOfWeek, defaultLevel, maxLevel }} month={mes} onMonthChange={setMes} value={dia} onChange={setDia} />
          {/* o texto como está no campo (não o TimeInput, que mostra o erro embaixo): "14:3" só deixa o Aplicar apagado */}
          <MaskInput className={classes["time"]} label={messages.time} mask="99:99" inputMode="numeric" value={hora} onChange={setHora} />
        </div>
      }
    />
  );
}

export type DateInputProps = DateFieldProps &
  CalendarBaseProps &
  CalendarLevelProps & {
    value?: DateValue | undefined;
    defaultValue?: DateValue | undefined;
    /** O dia digitado ou escolhido, também fora do limite; null só com o campo apagado; com o texto errado, data inválida: confira com
     * `Number.isNaN(d.getTime())` antes de usar (`toISOString()` lança erro, e o JSON dela é null). */
    onChange?: ((value: DateValue) => void) | undefined;
    /** Só leitura: mostra a data num campo que recebe o foco, sem calendário. */
    readOnly?: boolean | undefined;
  };

/** Data digitada ("15/09/2026", altura 48), com o calendário no ícone. A data errada continua escrita, com erro, e o formulário não envia. */
export function DateInput(props: DateInputProps) {
  const messages = useMessages();
  const p = useComponentProps("DateInput", {}, props);
  const { month, defaultMonth, onMonthChange, minDate, maxDate, excludeDate, firstDayOfWeek, defaultLevel, maxLevel, disabled, readOnly } = p;
  const campo = semChaves(p, [...DO_CALENDARIO, "disabled", "readOnly"]);
  const { dia, texto, erro, erroVisivel, acusar, escolher, digitar, sair } = useDateInputState(p);
  const [aberto, setAberto] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  // o campo volta outro depois do só leitura: a trava vai de novo
  useEffect(() => input.current?.setCustomValidity(erro ?? ""), [erro, readOnly]);
  if (readOnly) {
    return <InputBase {...campo} component="input" disabled={disabled} readOnly value={texto} />;
  }
  return (
    <MaskInput
      {...(campo as Omit<MaskInputProps, "mask">)}
      classNames={{ ...p.classNames, input: [classes["data"], p.classNames?.input].filter(Boolean).join(" ") }}
      disabled={disabled}
      mask="99/99/9999"
      inputMode="numeric"
      value={texto}
      onChange={digitar}
      ref={input}
      error={erro ? erroVisivel : p.error}
      onBlur={sair}
      // o Enter envia sem sair do campo: o navegador recusa, e o erro aparece
      onInvalid={acusar}
      rightSectionPointerEvents="auto"
      rightSection={
        <Popover opened={aberto && !disabled} onChange={setAberto} position="bottom-end" trapFocus>
          <Popover.Target>
            <ActionIcon aria-label={[messages.chooseDate, nomeDe(p.label, p["aria-label"])].filter(Boolean).join(": ")} color="text2" disabled={disabled}>
              <Icon name="calendar" />
            </ActionIcon>
          </Popover.Target>
          <Popover.Dropdown aria-label={messages.chooseDate}>
            <Calendar
              className={classes["calendar"]}
              {...{ month, defaultMonth, onMonthChange, minDate, maxDate, excludeDate, firstDayOfWeek, defaultLevel, maxLevel }}
              value={dia}
              onChange={(d) => {
                escolher(d);
                setAberto(false);
              }}
            />
          </Popover.Dropdown>
        </Popover>
      }
    />
  );
}

export type TimeInputProps = Omit<MaskInputProps, "mask" | "value" | "defaultValue" | "onChange"> & {
  /** "14:30" (24 h). */
  value?: string | undefined;
  defaultValue?: string | undefined;
  /** O texto do campo a cada mudança: "" só com o campo apagado; a hora errada ou incompleta chega como está escrita ("25:99",
   * "14:3"). Guarde o texto como veio e confira com `parseTime` só ao salvar ou calcular: trocar por "" aqui apaga o que a pessoa
   * ainda digita, e a hora some sem aviso. */
  onChange?: ((value: string) => void) | undefined;
};

/** Hora digitada em 24 h ("10:00"), como os campos Abre e Fecha do mockup: sem ícone. A hora errada continua escrita, com erro, e o formulário não envia. */
export function TimeInput(props: TimeInputProps) {
  const { value, defaultValue, onChange, onBlur, onInvalid, ref, ...rest } = useComponentProps("TimeInput", {}, props);
  const { texto, erro, erroVisivel, acusar, digitar, sair } = useTimeInputState({ value, defaultValue, onChange });
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  useEffect(() => input.current?.setCustomValidity(erro ?? ""), [erro]);
  return (
    <MaskInput
      {...rest}
      ref={input}
      mask="99:99"
      inputMode="numeric"
      value={texto}
      onChange={digitar}
      error={erro ? erroVisivel : rest.error}
      onBlur={(e) => {
        sair();
        onBlur?.(e);
      }}
      // o Enter envia sem sair do campo: o navegador recusa, e o erro aparece
      onInvalid={(e) => {
        acusar();
        onInvalid?.(e);
      }}
    />
  );
}
