import { useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import { borderWidth, fontSize, lineHeightPx, nativeFontFamily, radius, radiusFull, space, tones } from "@countify-oficial/tokens";
import { Text, View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import { Header } from "./Calendar.native";
import { useDateLanes, type DateLanesBaseProps } from "./useDateLanes";

export type DateLanesProps = DateLanesBaseProps & {
  /** Estilo da raiz. */
  style?: StyleProp<ViewStyle>;
};

const pct = (n: number) => `${n}%` as DimensionValue;

/**
 * Raias sobre os dias (celular): o nome da raia em cima da faixa, para a faixa ter a largura toda; barras com o texto
 * cortado e pontos com o texto embaixo quando cabe. Cada barra e cada ponto dizem o período ou o dia ao leitor de tela.
 */
export function DateLanes(props: DateLanesProps) {
  const p = useComponentProps("DateLanes", {}, props);
  const l = useDateLanes(p);
  const { colors: cor } = useCountifyTheme();
  const pequeno = { color: cor.text2, fontSize: fontSize.xs, lineHeight: lineHeightPx(fontSize.xs), fontFamily: nativeFontFamily[400] };
  return (
    <View style={[{ gap: space[3] }, p.style]}>
      {p.onStartChange ? (
        <Header titulo={l.titulo} anterior={{ label: l.messages.previousPeriod, disabled: false, onPress: l.anterior }} proximo={{ label: l.messages.nextPeriod, disabled: false, onPress: l.proximo }} />
      ) : (
        <Text accessibilityRole="header" style={{ color: cor.text, fontSize: fontSize.md, fontFamily: nativeFontFamily[700] }}>
          {l.titulo}
        </Text>
      )}
      <View>
        <View style={{ height: space[6] }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {l.eixo.map((t) => (
            <Text key={t.key} style={[pequeno, { position: "absolute", left: pct(t.left), transform: [{ translateX: -space[1] }] }]}>
              {t.label}
            </Text>
          ))}
        </View>
        {p.lanes.map((lane) => (
          <View key={lane.id} accessibilityLabel={lane.label} style={{ borderTopWidth: borderWidth.thin, borderTopColor: cor.divider, paddingTop: space[1] }}>
            <Text style={pequeno}>{lane.label}</Text>
            <View style={{ height: lane.marks ? space[8] + space[2] : space[8], marginTop: space[1] }}>
              {l.barras(lane).map(({ bar, left, width, cortadaAntes, cortadaDepois, periodo }) => {
                const t = tones[bar.color ?? "gray"];
                const variante = bar.variant ?? "light";
                return (
                  <View
                    key={bar.id}
                    accessible
                    accessibilityLabel={periodo ? `${bar.title}, ${periodo}` : bar.title}
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: space[1],
                      left: pct(left),
                      width: pct(width),
                      justifyContent: "center",
                      paddingHorizontal: space[2],
                      backgroundColor: cor[t.tint],
                      borderColor: cor[t.c],
                      borderWidth: variante === "light" ? 0 : borderWidth.thin,
                      borderStyle: variante === "dashed" ? "dashed" : "solid",
                      borderTopLeftRadius: cortadaAntes ? 0 : radius.sm,
                      borderBottomLeftRadius: cortadaAntes ? 0 : radius.sm,
                      borderTopRightRadius: cortadaDepois ? 0 : radius.sm,
                      borderBottomRightRadius: cortadaDepois ? 0 : radius.sm,
                    }}
                  >
                    <Text numberOfLines={1} style={{ color: cor[t.c], fontSize: fontSize.sm, fontFamily: nativeFontFamily[700] }}>
                      {bar.title}
                    </Text>
                  </View>
                );
              })}
              {l.pontos(lane).map((ponto) => {
                const texto = ponto.marcas.map((m) => m.title).join("; ");
                return (
                  <View key={ponto.key} accessible accessibilityLabel={`${ponto.data}: ${texto}`} style={{ position: "absolute", top: 0, left: pct(ponto.left), width: 0 }}>
                    <View style={{ position: "absolute", left: -space[1], width: space[2], height: space[2], borderRadius: space[1], backgroundColor: cor[tones[ponto.color].c] }} />
                    {ponto.comTexto && (
                      <Text numberOfLines={2} style={[pequeno, { position: "absolute", top: space[3], width: 120, ...(ponto.fim ? { right: -space[1], textAlign: "right" } : { left: -space[1] }) }]}>
                        {texto}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        ))}
        {l.hojeEm !== null && (
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ position: "absolute", top: 0, bottom: 0, left: pct(l.hojeEm), width: 0, borderLeftWidth: borderWidth.thick, borderLeftColor: cor.accent }}>
            <Text style={{ position: "absolute", top: 0, left: -space[5], width: space[8] + space[2], textAlign: "center", borderRadius: radiusFull, overflow: "hidden", backgroundColor: cor.accent, color: cor.onButton, fontSize: fontSize.xs, fontFamily: nativeFontFamily[700] }}>
              {l.hojeTexto}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
