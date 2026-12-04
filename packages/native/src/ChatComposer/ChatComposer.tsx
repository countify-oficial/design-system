import { useControllableState } from "@countify-oficial/hooks";
import { useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { borderWidth, fontSize, lineHeightPx, nativeFontFamily, space, state } from "@countify-oficial/tokens";
import type { ReactNode } from "react";
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { Icon } from "../Icon/Icon";
import { useThemeStyle } from "../styles";
import { Text } from "../Text/Text";

export interface ChatComposerProps extends Omit<TextInputProps, "style" | "value" | "defaultValue" | "onChange" | "onSubmitEditing" | "editable" | "multiline"> {
  /** Controlado: o texto. */
  value?: string | undefined;
  /** Não controlado: o texto inicial. Depois de enviar, a caixa se limpa sozinha. */
  defaultValue?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  /** Enviar (o botão). Recebe o texto como foi digitado. */
  onSubmit: (value: string) => void;
  /** Mostra o botão de anexar (clipe) e é chamado ao tocar nele. */
  onAttach?: (() => void) | undefined;
  /** Botão de anexar próprio, no lugar do padrão. */
  attach?: ReactNode;
  /** Acima do texto: os anexos escolhidos (Attachment). */
  attachments?: ReactNode;
  /** A resposta está chegando: não envia; com onStop, o enviar vira "Parar". */
  loading?: boolean | undefined;
  /** Para a resposta (com loading). */
  onStop?: (() => void) | undefined;
  /** Linhas até começar a rolar. Padrão: 6. */
  maxRows?: number | undefined;
  /** Mostra "12/500" ao lado do enviar (precisa de maxLength). */
  withCounter?: boolean | undefined;
  disabled?: boolean | undefined;
  style?: StyleProp<ViewStyle>;
}

const linha = lineHeightPx(fontSize.sm);

/** A caixa de perguntar ao assistente. No celular, a tecla de quebra de linha quebra a linha; envia pelo botão. */
export function ChatComposer(props: ChatComposerProps) {
  const messages = useMessages();
  const {
    value, defaultValue = "", onChange, onSubmit, onAttach, attach, attachments, loading, onStop, maxRows = 6, withCounter,
    placeholder = messages.chatPlaceholder, disabled, maxLength, style, testID, ...rest
  } = useComponentProps("ChatComposer", {}, props);
  const { colors: c } = useCountifyTheme();
  const tema = useThemeStyle("ChatComposer");
  const [texto, setTexto, controlado] = useControllableState({ value, defaultValue, onChange });
  const pode = !disabled && !loading && texto.trim() !== "";
  const enviar = () => {
    if (!pode) return;
    onSubmit(texto);
    if (!controlado) setTexto("");
  };
  return (
    <View
      testID={testID}
      style={[{ gap: space[2], paddingVertical: space[2], paddingHorizontal: space[3], borderTopWidth: borderWidth.thin, borderTopColor: c.divider, backgroundColor: c.card }, disabled && { opacity: state.disabledOpacity }, tema, style]}
    >
      {attachments !== undefined && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>{attachments}</View>}
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: space[2] }}>
        {attach ?? (onAttach && <ActionIcon accessibilityLabel={messages.attach} color="text2" disabled={disabled} onPress={onAttach}><Icon name="paperclip" size="sm" /></ActionIcon>)}
        <TextInput
          multiline
          accessibilityLabel={placeholder}
          placeholderTextColor={c.text3}
          {...rest}
          placeholder={placeholder}
          editable={!disabled}
          maxLength={maxLength}
          value={texto}
          onChangeText={setTexto}
          style={{ flex: 1, maxHeight: maxRows * linha + 2 * space[3], paddingVertical: space[3], paddingHorizontal: 0, color: c.text, fontSize: fontSize.sm, lineHeight: linha, fontFamily: nativeFontFamily[400] }}
        />
        {withCounter && maxLength !== undefined && <Text size="xs" color="text2" style={{ alignSelf: "center" }}>{`${texto.length}/${maxLength}`}</Text>}
        {loading && onStop ? (
          <ActionIcon accessibilityLabel={messages.stop} color="onButton" onPress={onStop} style={{ backgroundColor: c.button }}><Icon name="player-stop" variant="filled" size="sm" /></ActionIcon>
        ) : (
          <ActionIcon accessibilityLabel={messages.send} color="onButton" disabled={!pode} onPress={enviar} style={{ backgroundColor: c.button }}><Icon name="arrow-up" size="sm" /></ActionIcon>
        )}
      </View>
    </View>
  );
}
