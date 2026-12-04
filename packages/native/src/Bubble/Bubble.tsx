import { useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { radius, space } from "@countify-oficial/tokens";
import { use, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { Button } from "../Button/Button";
import { ContentColor } from "../contentColor";
import { MessageContext, type MessageSide } from "../Message/Message";
import { useThemeStyle } from "../styles";
import { Text } from "../Text/Text";

export interface BubbleProps {
  /** start: o assistente (cartão, à esquerda); end: a pessoa (cor do botão principal, à direita). Padrão: o da Message em volta, ou start. */
  side?: MessageSide | undefined;
  /** A hora, no canto de baixo da bolha ("14:32"). */
  time?: ReactNode;
  /** Não foi enviada: mostra "Não enviada" embaixo da bolha, com "Tentar de novo" se houver onRetry. */
  error?: boolean | undefined;
  /** Tenta enviar de novo (com error). */
  onRetry?: (() => void) | undefined;
  /** O texto: uma string, ou Text com partes em negrito (a cor vem da bolha). */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string | undefined;
}

/** O balão de uma mensagem da conversa. Com texto simples, o leitor de tela lê quem falou, a hora e o texto. */
export function Bubble(props: BubbleProps) {
  const messages = useMessages();
  const msg = use(MessageContext);
  const { side = msg?.side ?? "start", time, error, onRetry, children, style, testID } = useComponentProps("Bubble", {}, props);
  const { colors: c } = useCountifyTheme();
  const tema = useThemeStyle("Bubble");
  const fim = side === "end";
  const simples = typeof children === "string";
  return (
    <View testID={testID} style={[{ maxWidth: "88%", alignSelf: fim ? "flex-end" : "flex-start", alignItems: fim ? "flex-end" : "flex-start", gap: space[1] }, tema, style]}>
      <ContentColor value={fim ? c.onButton : c.text}>
        <View
          accessible
          accessibilityLabel={simples ? [msg?.label, children, typeof time === "string" ? time : undefined].filter(Boolean).join(", ") : undefined}
          style={[
            { paddingVertical: space[2], paddingHorizontal: space[3], borderRadius: radius.md, backgroundColor: fim ? c.button : c.card },
            // a ponta só na primeira de mensagens seguidas da mesma pessoa
            !msg?.grouped && (fim ? { borderBottomRightRadius: radius.xs } : { borderBottomLeftRadius: radius.xs }),
          ]}
        >
          {simples ? <Text size="sm">{children}</Text> : children}
          {time !== undefined && <Text size="xs" color={fim ? "onButton" : "text2"} align="end" style={{ marginTop: space[1] }}>{time}</Text>}
        </View>
      </ContentColor>
      {error && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[2] }}>
          <Text size="xs" color="down">{messages.notSent}</Text>
          {onRetry && <Button variant="link" size="xs" onPress={onRetry}>{messages.retry}</Button>}
        </View>
      )}
    </View>
  );
}
