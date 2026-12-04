import { formatNumber, hasContent, useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import { borderWidth, fontSize, headings, lineHeightPx, nativeFontFamily, space, type ColorRole, type Tone } from "@countify-oficial/tokens";
import { useId, type ReactNode } from "react";
import { Text as RNText, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import Svg, { Defs, Pattern, Rect } from "react-native-svg";
import { Progress } from "../Progress/Progress";
import { StatDiff, type StatDiffProps } from "../StatCard/StatDiff";
import { useThemeStyle } from "../styles";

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

export interface MeterProps extends StatDiffProps {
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
  /** O nome do medidor, à esquerda do valor ("Faturamento"). Quando é texto, também é o nome da barra para o leitor de tela. */
  label?: ReactNode;
  /** O valor em destaque. Padrão: a porcentagem da escala com uma casa ("39,7%"); `null` esconde. */
  valueLabel?: ReactNode;
  /** O que o leitor de tela diz do valor. Padrão: a porcentagem ("39,7%"). */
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
  /** Nome da barra para o leitor de tela, quando o label não é texto ou não existe. */
  accessibilityLabel?: string | undefined;
  /** Estilo do bloco. */
  style?: StyleProp<ViewStyle>;
  /** Identificador do bloco nos testes. */
  testID?: string | undefined;
}


const porcento = (n: number, min: number, max: number) => (max > min ? Math.min(100, Math.max(0, ((n - min) / (max - min)) * 100)) : 0);
// em andamento: listras de 4 a 45° sobre a mesma cor mais clara, como as do CSS da web
function Listras({ cor }: { cor: string }) {
  const id = `listras${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: cor, opacity: 0.35 }]} />
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id={id} width={space[2]} height={space[2]} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <Rect width={space[1]} height={space[2]} fill={cor} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </>
  );
}

const comoTexto = (no: ReactNode, estilo: StyleProp<TextStyle>) => (typeof no === "string" || typeof no === "number" ? <RNText style={estilo}>{no}</RNText> : no);

/**
 * Medidor de meta (mockup M-Hoje, "Meta de novembro"; W-Indicadores, "Conversão"): rótulo e valor em destaque, a barra
 * com o traço do esperado, a legenda dos dois lados e a linha de baixo. Com `sections`, a barra em partes (estoque:
 * disponível, reservado, em trânsito, avariado), com o eixo e a legenda de cada parte. Vai dentro de um Card.
 */
export function Meter(props: MeterProps) {
  const {
    value = 0, sections, min: minimo = 0, max: maximo, axis, label, valueLabel, valueText, marker, color = "accent", size = "md", startLabel,
    endLabel, footer, diff, diffLabel, diffFormat, invertDiff, accessibilityLabel, style, testID,
  } = useComponentProps("Meter", {}, props);
  const { colors: c, locale } = useCountifyTheme();
  const tema = useThemeStyle("Meter");
  const lg = size === "lg";
  const numero = (n: number) => formatNumber(n, { locale });
  // shortcut: a união value | sections quebra o Meta<typeof Meter> do Storybook, por isso o aviso; tipar quando ele aceitar
  if (props.value === undefined && !sections && __DEV__) console.warn("Meter: passe value ou sections; sem eles a barra fica em 0%.");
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
  const nome = accessibilityLabel ?? (typeof label === "string" ? label : undefined);
  // aprovado em 18/11/2026: o mockup pede o número do lg em 40; o maior título dos tokens é o tabTitle, de 32
  const h = lg ? headings.tabTitle : headings.number;
  const legenda = { fontSize: fontSize.sm, lineHeight: lineHeightPx(fontSize.sm), fontFamily: nativeFontFamily[400], fontVariant: ["tabular-nums"] } as const;
  return (
    <View testID={testID} style={[{ gap: lg ? space[4] : space[3] }, tema, style]}>
      {(hasContent(label) || hasContent(destaque) || diff !== undefined) && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: space[3] }}>
          {hasContent(label) && comoTexto(label, { color: c.text, fontSize: fontSize.md, lineHeight: lineHeightPx(fontSize.md), fontFamily: nativeFontFamily[500], flexShrink: 1 })}
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: space[2] }}>
            {hasContent(destaque) &&
              comoTexto(destaque, { color: c.text, fontSize: h.fontSize, lineHeight: lineHeightPx(h.fontSize, h.lineHeight), fontFamily: nativeFontFamily[h.fontWeight], fontVariant: ["tabular-nums"] })}
            <StatDiff diff={diff} diffLabel={diffLabel} diffFormat={diffFormat} invertDiff={invertDiff} size={lg ? fontSize.md : fontSize.sm} />
          </View>
        </View>
      )}
      {sections ? (
        <>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={nome}
            accessibilityValue={{ min: 0, max, now: soma, text: valueText ?? texto }}
            style={[
              // 16 no md, como no protótipo (as listras precisam de altura); 24 no lg
              { flexDirection: "row", gap: borderWidth.thin, height: space[4], borderRadius: space[2], overflow: "hidden", backgroundColor: c.borderStrong },
              lg && { height: space[6], borderRadius: space[3], backgroundColor: c.divider },
            ]}
          >
            {sections.map((s, i) => s.value > 0 && (
              <View key={i} style={{ width: `${porcento(s.value, 0, max)}%`, flexShrink: 1, backgroundColor: s.striped ? undefined : c[s.color ?? "accent"] }}>
                {s.striped && <Listras cor={c[s.color ?? "accent"]} />}
              </View>
            ))}
          </View>
          {axis && max > 0 && (
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row", justifyContent: "space-between", marginTop: -space[2] }}>
              {[0, max / 2, max].map((n, i) => (
                <RNText key={i} style={{ color: c.text2, fontSize: fontSize.xs, lineHeight: lineHeightPx(fontSize.xs), fontFamily: nativeFontFamily[400], fontVariant: ["tabular-nums"] }}>
                  {numero(n)}
                </RNText>
              ))}
            </View>
          )}
          {sections.length > 0 && (
            <View style={{ gap: space[1] }}>
              {sections.map((s, i) => (
                <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
                  <View style={{ width: space[3], height: space[3], borderRadius: space[1] - borderWidth.thin, overflow: "hidden", backgroundColor: s.striped ? undefined : c[s.color ?? "accent"] }}>
                    {s.striped && <Listras cor={c[s.color ?? "accent"]} />}
                  </View>
                  <RNText style={[legenda, { color: c.text, flexShrink: 1 }]}>{s.label}</RNText>
                  <RNText style={[legenda, { color: c.text, marginLeft: "auto", fontFamily: nativeFontFamily[500] }]}>{numero(s.value)}</RNText>
                </View>
              ))}
            </View>
          )}
        </>
      ) : (
        <Progress
          value={p}
          marker={marker === undefined ? undefined : porcento(marker, min, max)}
          color={color}
          accessibilityLabel={nome}
          accessibilityValue={{ min, max, now: Math.min(max, Math.max(min, value)), text: valueText ?? texto }}
          style={lg ? { height: space[4], borderRadius: space[2], backgroundColor: c.divider } : undefined}
        />
      )}
      {(hasContent(startLabel) || hasContent(endLabel) || hasContent(footer)) && (
        <View>
          {(hasContent(startLabel) || hasContent(endLabel)) && (
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space[3] }}>
              {comoTexto(startLabel ?? "", [legenda, { color: c.text, flexShrink: 1 }])}
              {hasContent(endLabel) && comoTexto(endLabel, [legenda, { color: c.text2, textAlign: "right" }])}
            </View>
          )}
          {hasContent(footer) && comoTexto(footer, { color: c.text2, fontSize: fontSize.xs, lineHeight: lineHeightPx(fontSize.xs), fontFamily: nativeFontFamily[400] })}
        </View>
      )}
    </View>
  );
}
