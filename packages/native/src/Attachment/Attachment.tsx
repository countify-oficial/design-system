import { formatBytes, formatNumber, hasContent, useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { borderWidth, fontSize, lineHeightPx, nativeFontFamily, radius, space, touchTarget } from "@countify-oficial/tokens";
import type { ReactNode } from "react";
import { Linking, Pressable, Text as RNText, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { FileIcon } from "../FileIcon/FileIcon";
import { Icon } from "../Icon/Icon";
import { Progress } from "../Progress/Progress";
import { useThemeStyle } from "../styles";

export interface AttachmentProps {
  /** O nome do arquivo ("NFe-48392.xml"). Quebra em várias linhas; o ícone sai da extensão dele. */
  name: string;
  /** O tipo MIME, para o ícone quando o nome não tem extensão. */
  type?: string | undefined;
  /** O tamanho em bytes: aparece formatado ("18 KB"). */
  size?: number | undefined;
  /** Texto livre depois do tamanho ("Validado na SEFAZ"; aceita um Badge com variant dot). */
  description?: ReactNode;
  /** done: enviado. uploading: a barra e "enviando, 60%". error: a mensagem de `error` em vermelho. Padrão: done. */
  status?: "done" | "uploading" | "error" | undefined;
  /** Com status uploading: quanto já foi, de 0 a 100. */
  progress?: number | undefined;
  /** Com status error: o motivo ("Acima do limite de 10 MB"). O leitor de tela avisa quando aparece. */
  error?: ReactNode;
  /** Tocar no anexo abre o endereço pelo sistema (Linking). */
  href?: string | undefined;
  /** Tocar no anexo faz isto (abrir uma prévia, por exemplo); vence o `href`. */
  onOpen?: (() => void) | undefined;
  /** Mostra o botão de baixar ("Baixar NFe-48392.xml"). */
  onDownload?: (() => void) | undefined;
  /** Mostra o botão de tirar o anexo ("Remover NFe-48392.xml"). */
  onRemove?: (() => void) | undefined;
  /** Mostra o botão de cancelar o envio ("Cancelar o envio de DANFE-48392.pdf"). */
  onCancel?: (() => void) | undefined;
  /** Outros botões, depois dos de baixar, tirar e cancelar: ActionIcon com o nome do arquivo no accessibilityLabel. */
  actions?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string | undefined;
}

const limitar = (n: number) => Math.min(100, Math.max(0, n));

/**
 * Um arquivo anexado, numa linha: o ícone do tipo, o nome, o tamanho, a situação (enviado, enviando com a barra, erro) e
 * os botões. Vários, dentro de um Attachment.Group.
 */
function AttachmentRoot(props: AttachmentProps) {
  const messages = useMessages();
  const { colors: c, locale } = useCountifyTheme();
  const tema = useThemeStyle("Attachment");
  const {
    name, type, size, description, status = "done", progress = 0, error, href, onOpen, onDownload, onRemove, onCancel, actions, style, testID,
  } = useComponentProps("Attachment", {}, props);
  const p = limitar(progress);
  const enviando = status === "uploading";
  const pequeno: TextStyle = { color: c.text2, fontSize: fontSize.xs, lineHeight: lineHeightPx(fontSize.xs), fontFamily: nativeFontFamily[400] };
  const meta = [
    size === undefined ? undefined : formatBytes(size, locale),
    description,
    enviando ? messages.uploading(formatNumber(p / 100, { locale, format: { style: "percent", maximumFractionDigits: 0 } })) : undefined,
  ].filter(hasContent);
  const abrir = onOpen ?? (href ? () => void Linking.openURL(href) : undefined);
  const botao = (rotulo: string, icone: "download" | "trash" | "close", acao: () => void) => (
    <ActionIcon accessibilityLabel={rotulo} color="text2" onPress={acao}>
      <Icon name={icone} size="sm" />
    </ActionIcon>
  );
  const conteudo = (
    <>
      <FileIcon name={name} type={type} />
      <View style={{ flex: 1, gap: space[1] }}>
        <RNText style={{ color: abrir ? c.accent : c.text, fontSize: fontSize.sm, lineHeight: lineHeightPx(fontSize.sm), fontFamily: nativeFontFamily[500] }}>{name}</RNText>
        {meta.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[1] }}>
            {meta.map((m, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>
                {i > 0 && <RNText style={pequeno}>·</RNText>}
                {typeof m === "string" || typeof m === "number" ? <RNText style={pequeno}>{m}</RNText> : m}
              </View>
            ))}
          </View>
        )}
        {enviando && <Progress value={p} accessibilityLabel={name} />}
        {status === "error" && hasContent(error) && (
          <RNText accessibilityRole="alert" accessibilityLiveRegion="assertive" style={[pequeno, { color: c.down }]}>
            {error}
          </RNText>
        )}
      </View>
    </>
  );
  const linha: ViewStyle = { flex: 1, flexDirection: "row", alignItems: "center", gap: space[3], minHeight: touchTarget };
  return (
    <View
      testID={testID}
      style={[
        { flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[2], paddingHorizontal: space[3], borderRadius: radius.sm },
        { backgroundColor: c.card, borderWidth: borderWidth.thin, borderColor: c.divider },
        tema,
        style,
      ]}
    >
      {abrir ? (
        <Pressable accessibilityRole={onOpen ? "button" : "link"} accessibilityLabel={name} onPress={abrir} style={linha}>
          {conteudo}
        </Pressable>
      ) : (
        <View style={linha}>{conteudo}</View>
      )}
      {(onDownload || onRemove || onCancel || hasContent(actions)) && (
        <View style={{ flexDirection: "row" }}>
          {onDownload && botao(messages.downloadFile(name), "download", onDownload)}
          {onRemove && botao(messages.remove(name), "trash", onRemove)}
          {onCancel && botao(messages.cancelUpload(name), "close", onCancel)}
          {actions}
        </View>
      )}
    </View>
  );
}

export interface AttachmentGroupProps {
  /** Os Attachment. */
  children?: ReactNode;
  /** Nome da lista para o leitor de tela ("Anexos da nota"). */
  accessibilityLabel?: string | undefined;
  style?: StyleProp<ViewStyle>;
  testID?: string | undefined;
}

/** A lista de anexos, com 8 entre eles. */
function AttachmentGroup(props: AttachmentGroupProps) {
  const { children, accessibilityLabel, style, testID } = useComponentProps("AttachmentGroup", {}, props);
  const tema = useThemeStyle("AttachmentGroup");
  return (
    <View testID={testID} accessibilityRole="list" accessibilityLabel={accessibilityLabel} style={[{ gap: space[2] }, tema, style]}>
      {children}
    </View>
  );
}

export const Attachment = Object.assign(AttachmentRoot, { Group: AttachmentGroup });
