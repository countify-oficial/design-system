import { useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { fontSize, lineHeightPx, nativeFontFamily, space } from "@countify-oficial/tokens";
import type { ReactNode } from "react";
import { Text as RNText, View, type StyleProp, type ViewStyle } from "react-native";
import { Button } from "../Button/Button";
import { ContentColor } from "../contentColor";
import { Icon } from "../Icon/Icon";
import { useThemeStyle } from "../styles";

export interface EmptyStateProps {
  /**
   * empty: nada para mostrar. error: esta parte da tela não carregou (o resto segue): ícone de alerta, título padrão
   * `messages.loadFailed`, anunciado na hora (alert) e, com `onRetry`, o botão "Tentar de novo". Padrão: empty.
   */
  variant?: "empty" | "error" | undefined;
  /** Ícone acima do título; recebe a cor de texto 2. Padrão: nenhum; no error, o de alerta. */
  icon?: ReactNode;
  /** O que falta ("Nenhuma análise salva") ou o que não carregou. Padrão no error: "Esta parte não carregou". */
  title?: ReactNode;
  description?: ReactNode;
  /** A ação ("+ Nova análise"). */
  children?: ReactNode;
  /** No error: mostra o botão "Tentar de novo" (do provider), antes das ações de `children`. */
  onRetry?: (() => void) | undefined;
  style?: StyleProp<ViewStyle>;
  testID?: string | undefined;
}

/** Estado vazio ou de falha: ocupa o lugar do conteúdo (só daquela parte da tela), diz o que falta ou o que não carregou e oferece a ação. */
export function EmptyState(props: EmptyStateProps) {
  const messages = useMessages();
  const { variant = "empty", icon, title, description, children, onRetry, style, testID } = useComponentProps("EmptyState", {}, props);
  const erro = variant === "error";
  const simbolo = icon ?? (erro ? <Icon name="alert" /> : undefined);
  const titulo = title ?? (erro ? messages.loadFailed : undefined);
  const tentar = erro && onRetry && <Button variant="outline" size="sm" onPress={onRetry}>{messages.retry}</Button>;
  const { colors: c } = useCountifyTheme();
  const tema = useThemeStyle("EmptyState");
  const texto = (conteudo: ReactNode, cor: string, tamanho: number, peso: 400 | 500) =>
    typeof conteudo === "string" ? (
      <RNText style={{ color: cor, fontSize: tamanho, lineHeight: lineHeightPx(tamanho), fontFamily: nativeFontFamily[peso], textAlign: "center" }}>{conteudo}</RNText>
    ) : (
      conteudo
    );
  return (
    <View testID={testID} accessibilityRole={erro ? "alert" : undefined} style={[{ alignItems: "center", gap: space[2], paddingVertical: space[8], paddingHorizontal: space[4] }, tema, style]}>
      {simbolo !== undefined && <ContentColor value={c.text2}>{simbolo}</ContentColor>}
      {titulo !== undefined && texto(titulo, c.text, fontSize.md, 500)}
      {description !== undefined && texto(description, c.text2, fontSize.sm, 400)}
      {(tentar || children !== undefined) && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space[3], marginTop: space[2] }}>
          {tentar}
          {children}
        </View>
      )}
    </View>
  );
}
