import { fileKind, fileKindColors, useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import { avatarSize, borderWidth, fontWeight, nativeFontFamily } from "@countify-oficial/tokens";
import { Text as RNText, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useThemeStyle } from "../styles";

export interface FileIconProps {
  /** O nome do arquivo ("NFe-48392.xml") ou só a extensão, com o ponto (".xml"). O tipo e a cor saem da extensão. */
  name?: string | undefined;
  /** O tipo MIME ("application/pdf"): vale quando o nome não tem uma extensão conhecida. */
  type?: string | undefined;
  /** sm 32 (só a cor e a forma, sem a extensão escrita), md 40, lg 48 de altura. Padrão: md. */
  size?: "sm" | "md" | "lg" | undefined;
  /** Nome para o leitor de tela ("Arquivo PDF"). Sem ele, o ícone é decorativo: o nome do arquivo já diz o tipo. */
  label?: string | undefined;
  style?: StyleProp<ViewStyle>;
  testID?: string | undefined;
}

/**
 * Ícone do tipo de arquivo: a folha com a extensão em letras pequenas, na cor do tipo (XML accent, PDF down, planilha up,
 * imagem warn, documento, compactado e outros em texto 2). As medidas acompanham a altura, como na web.
 */
export function FileIcon(props: FileIconProps) {
  const { name, type, size = "md", label, style, testID } = useComponentProps("FileIcon", {}, props);
  const { colors: c } = useCountifyTheme();
  const tema = useThemeStyle("FileIcon");
  const { kind, extension } = fileKind(name, type);
  const cor = c[fileKindColors[kind]];
  const h = avatarSize[size];
  const canto = { borderRadius: h * 0.1, borderTopRightRadius: h * 0.25 };
  return (
    <View
      testID={testID}
      {...(label ? { accessible: true, accessibilityRole: "image" as const, accessibilityLabel: label } : { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" as const })}
      style={[{ width: h * 0.85, height: h, justifyContent: "flex-end", alignItems: "center", paddingBottom: h * 0.125, overflow: "hidden", backgroundColor: c.card }, canto, tema, style]}
    >
      {/* o fundo e o contorno são a cor do tipo a 14% e 45%, como o color-mix da web */}
      <View style={[StyleSheet.absoluteFill, canto, { backgroundColor: cor, opacity: 0.14 }]} />
      <View style={[StyleSheet.absoluteFill, canto, { borderWidth: borderWidth.thin, borderColor: cor, opacity: 0.45 }]} />
      {/* no sm a letra ficaria miúda demais para ler */}
      {size !== "sm" && (
        <RNText style={{ color: cor, fontSize: h * 0.225, lineHeight: h * 0.225, fontFamily: nativeFontFamily[fontWeight.bold] }}>{extension.slice(0, 4).toUpperCase()}</RNText>
      )}
    </View>
  );
}
