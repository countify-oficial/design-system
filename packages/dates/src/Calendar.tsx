import { ActionIcon, Icon, UnstyledButton } from "@countify-oficial/core";
import { useComponentProps } from "@countify-oficial/provider";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { useCalendar, type CalendarBaseProps, type CalendarValueProps } from "./useCalendar";
import { useCalendarLevel, type CalendarLevelProps } from "./useCalendarLevel";
import classes from "./Calendar.module.css";

export type CalendarProps = CalendarBaseProps &
  CalendarValueProps &
  CalendarLevelProps & {
    className?: string | undefined;
    style?: React.CSSProperties | undefined;
  };

/**
 * Calendário do mês (role grid): setas andam pelos dias, PageUp/PageDown trocam o mês (com Shift, o ano), Home e End
 * vão ao começo e ao fim da semana, Enter ou espaço escolhe. Com type="range", o 1º dia começa e o 2º fecha o período.
 * O título sobe de nível: os 12 meses do ano e, no ano, 12 anos; escolher desce, e Esc volta um nível.
 */
export function Calendar(props: CalendarProps) {
  const p = useComponentProps("Calendar", {}, props);
  const c = useCalendar(p);
  const l = useCalendarLevel(c, p);
  // o foco segue o dia (ou o mês, o ano) só quando o teclado andou ou o nível mudou (não ao abrir)
  const focar = useRef(false);
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focar.current) return;
    focar.current = false;
    raiz.current?.querySelector<HTMLElement>('[role="grid"] [tabindex="0"]')?.focus();
  });
  const aoTeclar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!(l.nivel === "month" ? c.teclar(e.key, e.shiftKey) : l.teclar(e.key))) return;
    e.preventDefault();
    focar.current = true;
  };
  // Esc desce um nível sem fechar o seletor; nos dias, segue para o Popover (fecha)
  const aoEsc = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape" || !l.voltar()) return;
    e.preventDefault();
    e.stopPropagation();
    focar.current = true;
  };
  const subir = l.subir && (() => {
    l.subir?.();
    focar.current = true;
  });
  const dias = l.nivel === "month";
  return (
    // o Esc que sobe dos botões e das grades de dentro (todos com teclado próprio); o div não é um controle
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className={[classes["root"], p.className].filter(Boolean).join(" ")} style={p.style} ref={raiz} onKeyDown={aoEsc}>
      {/* o mesmo Header em todos os níveis: o aria-live não é recriado e anuncia o novo título */}
      <Header titulo={l.titulo} tituloLabel={l.tituloLabel} onTitulo={subir} {...(dias ? setasDoMes(c) : l.setas)} />
      {dias ? (
        <>
          <Weekdays c={c} />
          <div role="grid" aria-label={c.titulo} aria-multiselectable={p.type === "range" || undefined} className={classes["weeks"]}>
            {c.semanas.map((semana, i) => (
              <div key={i} role="row" className={classes["week"]}>
                {semana.map((d, j) =>
                  d ? (
                    <div
                      key={d.key}
                      role="gridcell"
                      data-key={d.key}
                      aria-label={d.label}
                      aria-selected={d.selected || d.range === "in"}
                      data-selected={d.selected || undefined}
                      aria-disabled={d.disabled || undefined}
                      data-today={d.today || undefined}
                      data-range={p.type === "range" ? (d.range ?? undefined) : undefined}
                      tabIndex={d.key === c.focoKey ? 0 : -1}
                      onClick={() => c.escolher(d.date)}
                      onKeyDown={aoTeclar}
                      className={classes["cell"]}
                    >
                      <span className={classes["day"]}>{d.date.getDate()}</span>
                    </div>
                  ) : (
                    <div key={`v${String(j)}`} role="gridcell" className={classes["empty"]} />
                  ),
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div role="grid" aria-label={l.titulo} className={classes["levelGrid"]}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} role="row" className={classes["levelRow"]}>
              {l.casas.slice(i * 3, i * 3 + 3).map((x) => (
                <div
                  key={x.key}
                  role="gridcell"
                  aria-label={x.label}
                  aria-selected={x.selected}
                  aria-disabled={x.disabled || undefined}
                  data-selected={x.selected || undefined}
                  data-today={x.today || undefined}
                  tabIndex={x.key === l.focoKey ? 0 : -1}
                  onClick={() => {
                    if (x.disabled) return;
                    l.escolher(x.key);
                    focar.current = true;
                  }}
                  onKeyDown={aoTeclar}
                  className={classes["levelCell"]}
                >
                  <span className={classes["levelValue"]}>{x.text}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const setasDoMes = (c: ReturnType<typeof useCalendar>) => ({
  anterior: { label: c.messages.previousMonth, disabled: !c.podeAntes, onPress: () => c.irMes(-1) },
  proximo: { label: c.messages.nextMonth, disabled: !c.podeDepois, onPress: () => c.irMes(1) },
});

export interface Seta {
  label: string;
  disabled: boolean;
  onPress: () => void;
}

/** As setas e o título no meio; com onTitulo, o título é o botão que sobe de nível (aria-live anuncia o que está à vista). */
export function Header({ titulo, tituloLabel, onTitulo, anterior, proximo }: { titulo: string; tituloLabel?: string | undefined; onTitulo?: (() => void) | undefined; anterior: Seta; proximo: Seta }) {
  return (
    <div className={classes["header"]}>
      <ActionIcon aria-label={anterior.label} radius="xl" disabled={anterior.disabled} onClick={anterior.onPress}>
        <Icon name="back" size="sm" />
      </ActionIcon>
      <span className={classes["title"]} aria-live="polite">
        {onTitulo ? (
          <UnstyledButton className={classes["titleButton"]} aria-label={`${titulo}, ${tituloLabel ?? ""}`} onClick={onTitulo}>
            {titulo}
            <Icon name="chevron-down" size="sm" />
          </UnstyledButton>
        ) : (
          titulo
        )}
      </span>
      <ActionIcon aria-label={proximo.label} radius="xl" disabled={proximo.disabled} onClick={proximo.onPress}>
        <Icon name="chevron-right" size="sm" />
      </ActionIcon>
    </div>
  );
}

/** As iniciais dos dias da semana. */
function Weekdays({ c }: { c: ReturnType<typeof useCalendar> }) {
  return (
    <div className={classes["weekdays"]} aria-hidden>
      {c.diasDaSemana.map((d) => (
        <abbr key={d.long} title={d.long} className={classes["weekday"]}>
          {d.short}
        </abbr>
      ))}
    </div>
  );
}

/** O título do mês com as setas e as iniciais dos dias (o do EventCalendar, que não sobe de nível). */
export function MonthHeader({ c }: { c: ReturnType<typeof useCalendar> }) {
  return (
    <>
      <Header titulo={c.titulo} {...setasDoMes(c)} />
      <Weekdays c={c} />
    </>
  );
}
