import { useComponentProps } from "@countify-oficial/provider";
import { space } from "@countify-oficial/tokens";
import { createContext, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useThemeStyle } from "../styles";
import { Text } from "../Text/Text";

/** start: quem responde (o assistente), à esquerda; end: a pessoa, à direita. */
export type MessageSide = "start" | "end";

/** O lado da Message em volta, quem falou com a hora e se ela continua a de cima (a bolha sem ponta): o Bubble usa os três. */
export const MessageContext = createContext<{ side: MessageSide; label: string; grouped: boolean } | undefined>(undefined);

export interface MessageProps {
  /** Quem falou ("Assistente", "Ana Lima"): vai com a hora no nome do Bubble de texto para o leitor de tela. */
  author: string;
  /** A hora, em texto ("14:32"). Para mostrar, use a hora do Bubble ou o footer. */
  time?: string | undefined;
  /** Lado: start (assistente, à esquerda) ou end (a pessoa, à direita). Os Bubbles de dentro seguem. Padrão: start. */
  side?: MessageSide | undefined;
  /** Avatar de quem falou (um Avatar size="sm"). */
  avatar?: ReactNode;
  /** Acima do conteúdo: o nome, ou o nome e o papel. Nada por padrão. */
  header?: ReactNode;
  /** Abaixo do conteúdo: a hora, "Visto". */
  footer?: ReactNode;
  /** Continua a mensagem anterior do mesmo autor: sem avatar (o espaço fica), sem header e a bolha sem a ponta, mais perto da de cima. */
  grouped?: boolean | undefined;
  /** O conteúdo: Bubble, Trace, anexos. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string | undefined;
}

const texto = (v: ReactNode, weight: "regular" | "medium") => (typeof v === "string" ? <Text size="xs" color="text2" weight={weight}>{v}</Text> : v);

/** A linha de uma mensagem da conversa: avatar, cabeçalho, conteúdo e rodapé. */
export function Message(props: MessageProps) {
  const { author, time, side = "start", avatar, header, footer, grouped, children, style, testID } = useComponentProps("Message", {}, props);
  const tema = useThemeStyle("Message");
  const fim = side === "end";
  return (
    <View testID={testID} style={[{ flexDirection: fim ? "row-reverse" : "row", alignItems: "flex-start", gap: space[2], marginTop: grouped ? -space[2] : 0 }, tema, style]}>
      {avatar !== undefined && (
        // agrupada, o avatar fica invisível: guarda a largura
        <View style={{ opacity: grouped ? 0 : 1 }} accessibilityElementsHidden={grouped} importantForAccessibility={grouped ? "no-hide-descendants" : "auto"}>
          {avatar}
        </View>
      )}
      <View style={{ flex: 1, gap: space[2], alignItems: fim ? "flex-end" : "flex-start" }}>
        {!grouped && header !== undefined && texto(header, "medium")}
        <MessageContext value={{ side, label: time ? `${author}, ${time}` : author, grouped: grouped ?? false }}>{children}</MessageContext>
        {footer !== undefined && texto(footer, "regular")}
      </View>
    </View>
  );
}
