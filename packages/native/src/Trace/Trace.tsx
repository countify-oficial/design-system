import { useControllableState } from "@countify-oficial/hooks";
import { useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { borderWidth, space, touchTarget } from "@countify-oficial/tokens";
import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { Collapse } from "../Collapse/Collapse";
import { Icon } from "../Icon/Icon";
import { Loader } from "../Loader/Loader";
import { useThemeStyle } from "../styles";
import { Text } from "../Text/Text";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";

/** done: feito (check verde); running: em andamento (girador); error: deu erro (alerta vermelho). */
export type TraceStepStatus = "done" | "running" | "error";

export interface TraceStep {
  /** O que fez ("Consultou as vendas de novembro"). */
  title: ReactNode;
  status: TraceStepStatus;
  /** À direita, em texto 2: o resultado ("12 lojas") ou uma ação ("Tentar de novo"). */
  detail?: ReactNode;
}

export interface TraceProps {
  /** Os passos, na ordem em que aconteceram. Vazio, o Trace não aparece. */
  steps: TraceStep[];
  /** O texto do botão. Padrão: "Pensando…" com um passo em andamento, "Parou com um erro" com um erro, ou "Feito em N passos". */
  summary?: ReactNode;
  /** Controlado: aberto? */
  opened?: boolean | undefined;
  /** Não controlado: começa aberto? Padrão: true. */
  defaultOpened?: boolean | undefined;
  onOpenedChange?: ((opened: boolean) => void) | undefined;
  style?: StyleProp<ViewStyle>;
  testID?: string | undefined;
}

const texto = (v: ReactNode, cor: "text" | "text2") => (typeof v === "string" ? <Text size="xs" color={cor}>{v}</Text> : v);

/** Os passos que o assistente fez para responder, numa lista que abre e fecha pelo resumo. */
export function Trace(props: TraceProps) {
  const messages = useMessages();
  const { steps, summary, opened, defaultOpened = true, onOpenedChange, style, testID } = useComponentProps("Trace", {}, props);
  const { colors: c } = useCountifyTheme();
  const tema = useThemeStyle("Trace");
  const [aberto, setAberto] = useControllableState({ value: opened, defaultValue: defaultOpened, onChange: onOpenedChange });
  const tem = (s: TraceStepStatus) => steps.some((p) => p.status === s);
  const resumo = summary ?? (tem("running") ? messages.thinking : tem("error") ? messages.traceError : messages.traceDone(steps.length));
  const estado = { done: messages.stepDone, running: messages.stepRunning, error: messages.stepError };
  // sem passos não há o que abrir: nada de "Feito em 0 passos"
  if (steps.length === 0) return null;
  return (
    <View testID={testID} style={[tema, style]}>
      <UnstyledButton
        accessibilityState={{ expanded: aberto }}
        onPress={() => setAberto(!aberto)}
        style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: space[1], minHeight: touchTarget }}
      >
        {typeof resumo === "string" ? <Text size="xs" color="text2" weight="medium">{resumo}</Text> : resumo}
        <Icon name="chevron-down" size="xs" color="text2" style={{ transform: [{ rotate: aberto ? "180deg" : "0deg" }] }} />
      </UnstyledButton>
      <Collapse in={aberto}>
        <View accessibilityRole="list" style={{ gap: space[1], paddingLeft: space[1], borderLeftWidth: borderWidth.thick, borderLeftColor: c.divider }}>
          {steps.map((p, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: space[2], paddingLeft: space[2] }}>
              {/* o estado em texto, para o leitor de tela; o ícone é o desenho dele */}
              <View accessible accessibilityRole="image" accessibilityLabel={estado[p.status]}>
                {p.status === "running" ? <Loader size="xs" color="text2" label={false} /> : <Icon name={p.status === "done" ? "check" : "alert"} size="sm" color={p.status === "done" ? "up" : "down"} />}
              </View>
              {/* sem espaço, o detalhe desce inteiro para a linha de baixo (à direita), em vez de título e detalhe quebrarem em dois */}
              <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space[2] }}>
                <View style={{ flexShrink: 1 }}>{texto(p.title, "text")}</View>
                {p.detail !== undefined && <View style={{ marginLeft: "auto" }}>{texto(p.detail, "text2")}</View>}
              </View>
            </View>
          ))}
        </View>
      </Collapse>
    </View>
  );
}
