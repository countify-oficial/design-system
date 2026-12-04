import { useControllableState } from "@countify-oficial/hooks";
import { useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import { borderWidth, fontSize, lineHeightPx, nativeFontFamily, radius, space } from "@countify-oficial/tokens";
import type { ReactNode } from "react";
import { Text as RNText, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { Avatar } from "../Avatar/Avatar";
import { Button } from "../Button/Button";
import { Collapse } from "../Collapse/Collapse";
import { Icon } from "../Icon/Icon";
import { useThemeStyle } from "../styles";

/** Um campo alterado: o nome, o valor de antes e o de depois. */
export interface ChangeListChange {
  /** Nome do campo ("Preço de venda"). */
  field: ReactNode;
  /** Valor antes da alteração. Vazio (sem valor, null ou "") aparece como "—". */
  before?: ReactNode;
  /** Valor depois da alteração. Vazio aparece como "—". */
  after?: ReactNode;
}

export interface ChangeListProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export interface ChangeListEntryProps {
  /** Quem alterou ("Ana Lima"): vira as iniciais do avatar e o começo do resumo. */
  author: string;
  /** Foto (uri) de quem alterou. Sem ela (ou se não carregar), as iniciais. */
  avatar?: string | undefined;
  /** Quando: data e hora no formato do provider ("03/12/2026, 14:20"). */
  date: Date | string | number;
  /** O que foi alterado ("Caneca de porcelana"), ao lado da data. */
  subject?: ReactNode;
  /** Resumo próprio ("Bruno Reis criou o cadastro"). Padrão: "Ana Lima alterou 3 campos" do provider. */
  title?: ReactNode;
  /** Os campos alterados: cada um vira um par, o nome em cima e antes → depois embaixo (sem nenhum antes, só o valor). */
  changes?: ChangeListChange[] | undefined;
  /** Campos à mostra (controlado). Com ele ou com `defaultOpened`, a entrada ganha o botão "Ver campos". */
  opened?: boolean | undefined;
  /** Campos à mostra no começo. Com `false`, a entrada começa recolhida, com o botão "Ver campos". */
  defaultOpened?: boolean | undefined;
  /** Ao abrir ou recolher os campos. */
  onOpenedChange?: ((opened: boolean) => void) | undefined;
  style?: StyleProp<ViewStyle>;
}

const vazio = (v: ReactNode) => v === undefined || v === null || v === "";
// o leitor de tela não lê o risco: o par ganha "Antes: …, Depois: …" quando os valores são texto
const texto = (v: ReactNode, emptyValue: string) => (vazio(v) ? emptyValue : typeof v === "string" || typeof v === "number" ? String(v) : undefined);

/** Uma alteração da ChangeList: quem, quando, o resumo e os campos com o valor de antes e o de depois. */
export function ChangeListEntry(props: ChangeListEntryProps) {
  const { colors: c, messages, locale } = useCountifyTheme();
  const { author, avatar, date, subject, title, changes = [], opened, defaultOpened, onOpenedChange, style } = useComponentProps("ChangeListEntry", {}, props);
  const tema = useThemeStyle("ChangeListEntry");
  const [aberto, setAberto] = useControllableState({ value: opened, defaultValue: defaultOpened ?? true, onChange: onOpenedChange });
  const recolhe = (opened !== undefined || defaultOpened !== undefined) && changes.length > 0;
  const d = new Date(date);
  const quando = Number.isNaN(d.getTime()) ? "" : d.toLocaleString(locale, { dateStyle: "short", timeStyle: "short" });
  const letra = (tamanho: number, peso: 400 | 500): TextStyle => ({ fontSize: tamanho, lineHeight: lineHeightPx(tamanho), fontFamily: nativeFontFamily[peso] });
  const marca: TextStyle = { paddingHorizontal: space[1], borderRadius: radius.xs, overflow: "hidden" };
  const valor = (v: ReactNode, s: TextStyle) =>
    vazio(v) ? <RNText style={[letra(fontSize.sm, 400), { color: c.text2 }]}>{messages.emptyValue}</RNText> : <RNText style={[letra(fontSize.sm, 400), marca, s]}>{v}</RNText>;

  // cadastro novo (nenhum antes): cada par mostra só o valor, sem "— →"
  const semAntes = changes.every((m) => vazio(m.before));
  const campos = changes.length > 0 && (
    <View style={{ marginTop: space[3] }}>
      {changes.map((m, i) => {
        const antes = texto(m.before, messages.emptyValue);
        const depois = texto(m.after, messages.emptyValue);
        const nome = typeof m.field === "string" ? m.field : undefined;
        const rotulo =
          antes === undefined || depois === undefined || nome === undefined ? undefined
          : semAntes ? `${nome}, ${messages.changeValue}: ${depois}`
          : `${nome}, ${messages.changeBefore}: ${antes}, ${messages.changeAfter}: ${depois}`;
        return (
          <View key={i} accessible accessibilityLabel={rotulo} style={{ paddingVertical: space[2], gap: space[1], borderTopWidth: borderWidth.thin, borderColor: c.divider }}>
            <RNText style={[letra(fontSize.sm, 500), { color: c.text }]}>{m.field}</RNText>
            <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: space[2] }}>
              {!semAntes && (
                <>
                  {valor(m.before, { backgroundColor: c.chip, color: c.text2, textDecorationLine: "line-through" })}
                  <RNText style={[letra(fontSize.sm, 400), { color: c.text2 }]}>→</RNText>
                </>
              )}
              {valor(m.after, { backgroundColor: c.upTint, color: c.text, fontFamily: nativeFontFamily[500] })}
            </View>
          </View>
        );
      })}
    </View>
  );

  return (
    <View style={[{ padding: space[4], borderRadius: radius.md, backgroundColor: c.card, borderWidth: borderWidth.thin, borderColor: c.divider }, tema, style]}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[3] }}>
        <Avatar name={author} src={avatar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <RNText style={[letra(fontSize.md, 500), { color: c.text }]}>{title ?? messages.changedFields(author, changes.length)}</RNText>
          <RNText style={[letra(fontSize.sm, 400), { color: c.text2 }]}>{quando}{subject !== undefined && <> · {subject}</>}</RNText>
        </View>
        {recolhe && (
          <Button
            variant="subtle"
            size="sm"
            accessibilityState={{ expanded: aberto }}
            onPress={() => setAberto(!aberto)}
            rightSection={<View style={{ transform: [{ rotate: aberto ? "180deg" : "0deg" }] }}><Icon name="chevron-down" size="sm" /></View>}
          >
            {aberto ? messages.hideChanges : messages.showChanges}
          </Button>
        )}
      </View>
      {recolhe ? <Collapse in={aberto}>{campos}</Collapse> : campos}
    </View>
  );
}

function ChangeListRoot(props: ChangeListProps) {
  const { children, style } = useComponentProps("ChangeList", {}, props);
  const tema = useThemeStyle("ChangeList");
  return <View accessibilityRole="list" style={[{ gap: space[3] }, tema, style]}>{children}</View>;
}

/**
 * O que mudou no cadastro: a lista das alterações, na ordem recebida (mande a mais recente primeiro). No celular,
 * cada campo é um par: o nome em cima, antes → depois embaixo.
 */
export const ChangeList = Object.assign(ChangeListRoot, { Entry: ChangeListEntry });
