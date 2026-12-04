import { useReducedMotion } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { space } from "@countify-oficial/tokens";
import { useRef, useState, type ComponentRef, type ReactNode } from "react";
import { ScrollView, View, type ScrollViewProps } from "react-native";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { Icon } from "../Icon/Icon";
import { useThemeStyle } from "../styles";

export interface MessageScrollerProps extends Omit<ScrollViewProps, "children" | "horizontal"> {
  /** As mensagens, da mais antiga à mais nova, cada uma um filho direto (Message). */
  children?: ReactNode;
  /** Uma resposta está chegando (accessibilityState busy). */
  busy?: boolean | undefined;
}

// px do fim que ainda contam como "no fim"
const PERTO_DO_FIM = 8;

/**
 * A área que rola a conversa. Abre na mensagem mais nova; com a pessoa no fim, acompanha as novas e a resposta
 * chegando; se ela rolou para cima, não puxa e mostra "Ir para a mensagem mais nova". Mensagens antigas carregadas no
 * topo não mudam o que está na tela (maintainVisibleContentPosition).
 */
export function MessageScroller(props: MessageScrollerProps) {
  const messages = useMessages();
  const reduzir = useReducedMotion();
  const { children, busy, style, contentContainerStyle, onScroll, onContentSizeChange, ...rest } = useComponentProps("MessageScroller", {}, props);
  const tema = useThemeStyle("MessageScroller");
  const area = useRef<ComponentRef<typeof ScrollView>>(null);
  const noFim = useRef(true);
  const [longe, setLonge] = useState(false);
  return (
    <View style={[{ flex: 1 }, tema, style]}>
      <ScrollView
        ref={area}
        accessibilityLiveRegion="polite"
        accessibilityState={{ busy: !!busy }}
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        scrollEventThrottle={16}
        {...rest}
        contentContainerStyle={[{ gap: space[3], padding: space[4] }, contentContainerStyle]}
        onScroll={(e) => {
          const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
          noFim.current = contentSize.height - contentOffset.y - layoutMeasurement.height <= PERTO_DO_FIM;
          setLonge(!noFim.current);
          onScroll?.(e);
        }}
        onContentSizeChange={(w, h) => {
          if (noFim.current) area.current?.scrollToEnd({ animated: false });
          onContentSizeChange?.(w, h);
        }}
      >
        {children}
      </ScrollView>
      {longe && (
        <ActionIcon
          variant="default"
          accessibilityLabel={messages.scrollToLatest}
          onPress={() => area.current?.scrollToEnd({ animated: !reduzir })}
          style={{ position: "absolute", bottom: space[3], alignSelf: "center" }}
        >
          <Icon name="arrow-down" size="sm" />
        </ActionIcon>
      )}
    </View>
  );
}
