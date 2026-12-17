import { ActionIcon, Icon, UnstyledButton } from "@countify-oficial/native";
import { useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import { borderWidth, calendar, fontSize, lineHeightPx, nativeFontFamily, radius, space, state, touchTarget } from "@countify-oficial/tokens";
import type { ReactNode } from "react";
import { Pressable, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useCalendar, type CalendarBaseProps, type CalendarDay, type CalendarValueProps } from "./useCalendar";
import { useCalendarLevel, type CalendarLevelProps } from "./useCalendarLevel";

export type CalendarProps = CalendarBaseProps & CalendarValueProps & CalendarLevelProps & { style?: StyleProp<ViewStyle> };

/**
 * Calendário do mês (M-Periodo): setas redondas, dia em círculo de 40; com type="range", a faixa liga as pontas. Tocar no
 * título mostra os 12 meses do ano e, no ano, 12 anos; escolher desce de nível.
 */
export function Calendar(props: CalendarProps) {
  const p = useComponentProps("Calendar", {}, props);
  const c = useCalendar(p);
  const l = useCalendarLevel(c, p);
  if (l.nivel === "month") return <CalendarView c={c} range={p.type === "range"} style={p.style} level={l} />;
  return <LevelView l={l} style={p.style} />;
}

export interface Seta {
  label: string;
  disabled: boolean;
  onPress: () => void;
}

/** As setas e o título no meio; com onTitulo, o título é o botão que sobe de nível. */
export function Header({ titulo, tituloLabel, onTitulo, anterior, proximo }: { titulo: string; tituloLabel?: string | undefined; onTitulo?: (() => void) | undefined; anterior: Seta; proximo: Seta }) {
  const { colors: cor } = useCountifyTheme();
  const texto = <Text accessibilityLiveRegion="polite" style={{ color: cor.text, fontSize: fontSize.md, fontFamily: nativeFontFamily[700] }}>{titulo}</Text>;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <ActionIcon accessibilityLabel={anterior.label} radius="xl" disabled={anterior.disabled} onPress={anterior.onPress}>
        <Icon name="back" size="sm" />
      </ActionIcon>
      {onTitulo ? (
        <UnstyledButton
          accessibilityRole="button"
          accessibilityLabel={`${titulo}, ${tituloLabel ?? ""}`}
          onPress={onTitulo}
          style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space[1], minHeight: touchTarget, paddingHorizontal: space[2], borderRadius: radius.sm }, pressed && { opacity: state.pressedOpacity }]}
        >
          {texto}
          <Icon name="chevron-down" size="sm" />
        </UnstyledButton>
      ) : (
        texto
      )}
      <ActionIcon accessibilityLabel={proximo.label} radius="xl" disabled={proximo.disabled} onPress={proximo.onPress}>
        <Icon name="chevron-right" size="sm" />
      </ActionIcon>
    </View>
  );
}

// a linha das iniciais com altura fixa, para a grade de meses medir o mesmo que a de dias
const letraDaSemana = { fontSize: fontSize.xs, lineHeight: lineHeightPx(fontSize.xs) };
/** A altura dos dias (a linha das iniciais e 6 semanas): a grade de meses e a de anos usam a mesma, sem pular ao trocar. */
const alturaDosDias = letraDaSemana.lineHeight + space[2] + 6 * calendar.daySize + 5 * space[1];

/** A grade dos 12 meses (ou 12 anos), 3 × 4: a casa inteira é o alvo; o preenchimento (88 × 44) fica no meio. */
function LevelView({ l, style }: { l: ReturnType<typeof useCalendarLevel>; style?: StyleProp<ViewStyle> }) {
  const { colors: cor } = useCountifyTheme();
  return (
    <View style={[{ gap: space[2] }, style]}>
      <Header titulo={l.titulo} tituloLabel={l.tituloLabel} onTitulo={l.subir} {...l.setas} />
      <View style={{ gap: space[1], height: alturaDosDias }}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ flex: 1, flexDirection: "row", gap: space[1] }}>
            {l.casas.slice(i * 3, i * 3 + 3).map((x) => (
              <Pressable
                key={x.key}
                accessibilityRole="button"
                accessibilityLabel={x.label}
                accessibilityState={{ selected: x.selected, disabled: x.disabled }}
                disabled={x.disabled}
                onPress={() => l.escolher(x.key)}
                style={({ pressed }) => [{ flex: 1, alignItems: "center", justifyContent: "center" }, pressed && { opacity: state.pressedOpacity }]}
              >
                <View
                  style={[
                    { width: 2 * touchTarget, maxWidth: "100%", height: touchTarget, alignItems: "center", justifyContent: "center", borderRadius: radius.sm },
                    x.today && { borderWidth: borderWidth.thick, borderColor: cor.text },
                    x.selected && { backgroundColor: cor.button, borderWidth: 0 },
                  ]}
                >
                  <Text style={{ color: x.selected ? cor.onButton : x.disabled ? cor.borderStrong : cor.text, fontSize: fontSize.md, fontFamily: nativeFontFamily[x.selected ? 700 : 400], fontVariant: ["tabular-nums"] }}>{x.text}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * O mês desenhado (o mesmo no Calendar e no EventCalendar). `marks` põe algo embaixo do número (os pontos dos eventos);
 * `onPress` troca o toque no dia (padrão: escolher) e `label` o nome do dia.
 */
export function CalendarView({
  c, range, style, marks, onPress = c.escolher, label = (d) => d.label, level,
}: {
  c: ReturnType<typeof useCalendar>;
  /** O nível do Calendar: o título vira o botão que mostra os meses (o EventCalendar não passa). */
  level?: ReturnType<typeof useCalendarLevel> | undefined;
  range: boolean;
  style?: StyleProp<ViewStyle>;
  marks?: ((d: CalendarDay) => ReactNode) | undefined;
  onPress?: ((date: Date) => void) | undefined;
  label?: ((d: CalendarDay) => string) | undefined;
}) {
  const { colors: cor } = useCountifyTheme();
  const meio = calendar.daySize / 2;
  // com marcas, o dia ganha a linha delas (8) e o vão (4) embaixo do círculo
  const altura = marks ? calendar.daySize + space[1] + space[2] : calendar.daySize;
  return (
    <View style={[{ gap: space[2] }, style]}>
      <Header
        titulo={c.titulo}
        tituloLabel={level?.tituloLabel}
        onTitulo={level?.subir}
        anterior={{ label: c.messages.previousMonth, disabled: !c.podeAntes, onPress: () => c.irMes(-1) }}
        proximo={{ label: c.messages.nextMonth, disabled: !c.podeDepois, onPress: () => c.irMes(1) }}
      />
      <View style={{ flexDirection: "row" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {c.diasDaSemana.map((d) => (
          <Text key={d.long} style={[letraDaSemana, { flex: 1, textAlign: "center", color: cor.text2, fontFamily: nativeFontFamily[400] }]}>{d.short}</Text>
        ))}
      </View>
      <View style={{ gap: space[1] }}>
        {c.semanas.map((semana, i) => (
          <View key={i} style={{ flexDirection: "row" }}>
            {semana.map((d, j) => {
              if (!d) return <View key={`v${String(j)}`} style={{ flex: 1, height: altura }} />;
              const papel = range ? d.range : null;
              return (
                <Pressable
                  key={d.key}
                  accessibilityRole="button"
                  accessibilityLabel={label(d)}
                  accessibilityState={{ selected: d.selected || papel === "in", disabled: d.disabled }}
                  disabled={d.disabled}
                  onPress={() => onPress(d.date)}
                  style={({ pressed }) => [{ flex: 1, height: altura, alignItems: "center", justifyContent: marks ? "flex-start" : "center", gap: space[1] }, papel === "in" && { backgroundColor: cor.rangeTint }, pressed && { opacity: state.pressedOpacity }]}
                >
                  {(papel === "start" || papel === "end") && (
                    <View style={{ position: "absolute", top: 0, bottom: 0, left: papel === "start" ? "50%" : 0, right: papel === "end" ? "50%" : 0, backgroundColor: cor.rangeTint }} />
                  )}
                  <View
                    style={[
                      { width: calendar.daySize, height: calendar.daySize, borderRadius: meio, alignItems: "center", justifyContent: "center" },
                      d.today && { borderWidth: borderWidth.thick, borderColor: cor.text },
                      d.selected && { backgroundColor: cor.button, borderWidth: 0 },
                    ]}
                  >
                    <Text
                      style={{
                        color: d.selected ? cor.onButton : d.disabled ? cor.borderStrong : cor.text,
                        fontSize: fontSize.md,
                        fontFamily: nativeFontFamily[d.selected ? 700 : 400],
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {d.date.getDate()}
                    </Text>
                  </View>
                  {marks?.(d)}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
