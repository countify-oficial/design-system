import { formatNumber, hasContent, useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import type { ColorRole, Tone } from "@countify-oficial/tokens";
import { useId, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";
import { Progress } from "../Progress/Progress";
import { StatDiff, type StatDiffProps } from "../StatCard/StatDiff";
import { colorVar, cx, useStyles, type StylesApiProps } from "../styles";
import classes from "./Meter.module.css";

/** Uma parte da barra em partes (`sections`). */
export interface MeterSection {
  /** Quanto vale a parte, na unidade do total (860 peças). */
  value: number;
  /** O nome da parte, na legenda e no que o leitor de tela diz ("Disponível"). */
  label: string;
  /** Papel de cor da parte (accent, warn, down, up, text2…). Padrão: accent. */
  color?: ColorRole | undefined;
  /** Listrada: o que ainda está em andamento ("Em trânsito"). */
  striped?: boolean | undefined;
}

export interface MeterProps
  extends StatDiffProps,
    StylesApiProps<"root" | "header" | "label" | "figure" | "value" | "diff" | "bar" | "section" | "axis" | "sections" | "legend" | "start" | "end" | "footer">,
    Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children" | "color"> {
  /** O começo da escala. Padrão: 0. Com `sections`, a escala começa sempre em 0. */
  min?: number | undefined;
  /**
   * O fim da escala (a meta, o total). Padrão: 100. Com `sections`, padrão: a soma das partes; o que faltar até max fica
   * como trilho vazio e, se a soma passar de max, a escala vai até a soma.
   */
  max?: number | undefined;
  /**
   * O valor medido, na mesma unidade de min e max (71400 de 180000, 25 de 180). Obrigatório sem `sections`: sem nenhum
   * dos dois a barra fica em 0% e, no desenvolvimento, o console avisa.
   */
  value?: number | undefined;
  /**
   * Barra em partes: uma parte por valor, proporcional ao total, com a legenda (cor, rótulo e número) embaixo. O leitor de
   * tela lê todas as partes no valor da barra ("Disponível 860, Reservado 190…"). Com ela, `value` e `marker` não valem;
   * sem partes (lista vazia), o trilho fica vazio e o total é 0.
   */
  sections?: MeterSection[] | undefined;
  /** Com `sections`: o eixo embaixo da barra (0, o meio e o fim da escala). */
  axis?: boolean | undefined;
  /** O nome do medidor, à esquerda do valor ("Faturamento"). Também é o nome da barra para o leitor de tela. */
  label?: ReactNode;
  /** O valor em destaque. Padrão: a porcentagem da escala com uma casa ("39,7%"); `null` esconde. */
  valueLabel?: ReactNode;
  /** O que o leitor de tela diz do valor (aria-valuetext). Padrão: a porcentagem ("39,7%"). */
  valueText?: string | undefined;
  /** O esperado até agora, na unidade de value: um traço sobre a barra. Só sem `sections`. */
  marker?: number | undefined;
  /** Tom da parte cheia. Padrão: accent. Com `sections`, vale a cor de cada parte. */
  color?: Tone | undefined;
  /** md: o bloco da meta (barra de 8, número de 28). lg: a barra de conversão (barra de 16, número maior). Padrão: md. */
  size?: "md" | "lg" | undefined;
  /** Embaixo da barra, à esquerda ("R$ 71.400 de R$ 180.000"). */
  startLabel?: ReactNode;
  /** Embaixo da barra, à direita, em texto 2 ("dia 11 de 30"). */
  endLabel?: ReactNode;
  /** A linha de baixo, em 13 texto 2 ("1.428 peças vendidas no mês"). */
  footer?: ReactNode;
}


/** A porcentagem de value entre min e max, presa entre 0 e 100. */
const porcento = (n: number, min: number, max: number) => (max > min ? Math.min(100, Math.max(0, ((n - min) / (max - min)) * 100)) : 0);

/**
 * Medidor de meta (mockup W-Hoje, "Meta de novembro"; W-Indicadores, "Conversão"): rótulo e valor em destaque, a barra
 * (`role="meter"`) com o traço do esperado, a legenda dos dois lados e a linha de baixo. Com `sections`, a barra em partes
 * (estoque: disponível, reservado, em trânsito, avariado), com o eixo e a legenda de cada parte. Vai dentro de um Card.
 */
export function Meter(props: MeterProps) {
  const { locale } = useCountifyTheme();
  const {
    value = 0, sections, min: minimo = 0, max: maximo, axis, label, valueLabel, valueText, marker, color = "accent", size = "md", startLabel,
    endLabel, footer, diff, diffLabel, diffFormat, invertDiff, "aria-label": ariaLabel, className, style, classNames, styles, ...rest
  } = useComponentProps("Meter", {}, props);
  const getStyles = useStyles("Meter", classes, { className, style, classNames, styles });
  const id = useId();
  const numero = (n: number) => formatNumber(n, { locale });
  // shortcut: a união value | sections quebra o Meta<typeof Meter> do Storybook, por isso o aviso; tipar quando ele aceitar
  if (props.value === undefined && !sections && process.env.NODE_ENV !== "production") console.warn("Meter: passe value ou sections; sem eles a barra fica em 0%.");
  const soma = sections?.reduce((t, s) => t + Math.max(0, s.value), 0) ?? 0;
  const min = sections ? 0 : minimo;
  // com sections a escala cobre a soma: as partes não encolhem quando passam de max
  const max = sections ? Math.max(soma, maximo ?? 0) : (maximo ?? 100);
  const p = porcento(value, min, max);
  const texto = !sections
    ? `${formatNumber(p, { locale, decimalScale: 1 })}%`
    : sections.length
      ? sections.map((s) => `${s.label} ${numero(s.value)}`).join(", ")
      : numero(0);
  const destaque = valueLabel === undefined ? (sections ? numero(soma) : texto) : valueLabel;
  const comRotulo = hasContent(label);
  const barra = getStyles("bar");
  const nome = { "aria-labelledby": comRotulo && !ariaLabel ? id : undefined, "aria-label": ariaLabel };
  return (
    <div data-size={size} {...rest} {...getStyles("root")}>
      {(comRotulo || hasContent(destaque) || diff !== undefined) && (
        <div {...getStyles("header")}>
          {comRotulo && <span id={id} {...getStyles("label")}>{label}</span>}
          <span {...getStyles("figure")}>
            {hasContent(destaque) && <span {...getStyles("value")}>{destaque}</span>}
            <StatDiff diff={diff} diffLabel={diffLabel} diffFormat={diffFormat} invertDiff={invertDiff} {...getStyles("diff")} />
          </span>
        </div>
      )}
      {sections ? (
        <>
          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={soma}
            aria-valuetext={valueText ?? texto}
            {...nome}
            className={cx(classes["track"], barra.className)}
            style={barra.style}
          >
            {sections.map((s, i) => s.value > 0 && (
              <div
                key={i}
                data-striped={s.striped || undefined}
                {...getStyles("section", { "--meter-part": `${porcento(s.value, 0, max)}%`, "--meter-part-c": colorVar(s.color ?? "accent", "accent") })}
              />
            ))}
          </div>
          {axis && max > 0 && (
            <div aria-hidden {...getStyles("axis")}>
              <span>0</span>
              <span>{numero(max / 2)}</span>
              <span>{numero(max)}</span>
            </div>
          )}
          {sections.length > 0 && (
            <ul {...getStyles("sections")}>
              {sections.map((s, i) => (
                <li key={i} className={classes["sectionsItem"]}>
                  <span aria-hidden data-striped={s.striped || undefined} className={classes["swatch"]} style={{ "--meter-part-c": colorVar(s.color ?? "accent", "accent") } as CSSProperties} />
                  {s.label}
                  <span className={classes["sectionsValue"]}>{numero(s.value)}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <Progress
          role="meter"
          value={p}
          marker={marker === undefined ? undefined : porcento(marker, min, max)}
          color={color}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={Math.min(max, Math.max(min, value))}
          aria-valuetext={valueText ?? texto}
          {...nome}
          {...getStyles("bar")}
        />
      )}
      {(hasContent(startLabel) || hasContent(endLabel) || hasContent(footer)) && (
        <div {...getStyles("legend")}>
          {(hasContent(startLabel) || hasContent(endLabel)) && (
            <div className={classes["legendRow"]}>
              <span {...getStyles("start")}>{startLabel}</span>
              {hasContent(endLabel) && <span {...getStyles("end")}>{endLabel}</span>}
            </div>
          )}
          {hasContent(footer) && <span {...getStyles("footer")}>{footer}</span>}
        </div>
      )}
    </div>
  );
}
