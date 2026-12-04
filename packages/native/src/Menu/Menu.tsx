import { useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { borderWidth, compactRowHeight, fontSize, nativeFontFamily, overlineTracking, space, state, touchTarget, type ColorRole } from "@countify-oficial/tokens";
import { cloneElement, createContext, useContext, useState, type ReactElement, type ReactNode } from "react";
import { Text as RNText, View, type GestureResponderEvent } from "react-native";
import { ContentColor } from "../contentColor";
import { Icon } from "../Icon/Icon";
import { Popover, PopoverDropdown, PopoverTarget, usePopoverContext, type PopoverProps } from "../Popover/Popover";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";

export interface MenuItemProps {
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  /** Papel de cor (down para "Excluir"). */
  color?: ColorRole | undefined;
  onPress?: ((e: GestureResponderEvent) => void) | undefined;
  /** Mantém a folha aberta ao escolher. */
  closeMenuOnClick?: boolean | undefined;
  disabled?: boolean | undefined;
  children?: ReactNode;
}

// os itens marcáveis: o papel e o estado que o leitor de tela anuncia
interface Marcavel {
  papel?: "checkbox" | "radio";
  checked?: boolean;
}

function Linha(props: MenuItemProps & Marcavel) {
  const { setAberto } = usePopoverContext();
  const { leftSection, rightSection, color, onPress, closeMenuOnClick = true, disabled, children, papel, checked } = useComponentProps("MenuItem", {}, props);
  const { colors: c } = useCountifyTheme();
  const cor = color ? c[color] : c.text;
  return (
    <ContentColor value={color ? cor : c.text2}>
      <UnstyledButton
        accessibilityRole={papel ?? "menuitem"}
        {...(papel && { accessibilityState: { checked: !!checked } })}
        disabled={disabled}
        onPress={(e: GestureResponderEvent) => {
          onPress?.(e);
          if (closeMenuOnClick) setAberto(false);
        }}
        style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space[3], minHeight: compactRowHeight }, pressed && { opacity: state.pressedOpacity }, disabled && { opacity: state.disabledOpacity }]}
      >
        {leftSection}
        {typeof children === "string" ? <RNText style={{ flex: 1, color: cor, fontSize: fontSize.md, fontFamily: nativeFontFamily[400] }}>{children}</RNText> : children}
        {rightSection}
      </UnstyledButton>
    </ContentColor>
  );
}

/** Um item do menu: uma linha de 56 na folha. */
export function MenuItem(props: MenuItemProps) {
  return <Linha {...props} />;
}

/** O check na coluna do ícone; desmarcado, invisível e do mesmo tamanho (os textos ficam alinhados). */
const marca = (ligado: boolean) => <Icon name="check" size="sm" style={!ligado && { opacity: 0 }} />;

export interface MenuCheckboxItemProps extends Omit<MenuItemProps, "leftSection" | "closeMenuOnClick" | "onPress"> {
  /** Marcado: mostra o check. Padrão: false. */
  checked?: boolean | undefined;
  /** Chamado ao marcar ou desmarcar, com o valor novo. A folha continua aberta. */
  onChange?: ((checked: boolean) => void) | undefined;
}

/** Item que liga e desliga (as colunas visíveis de uma lista). Marcar não fecha a folha. */
export function MenuCheckboxItem({ checked = false, onChange, ...props }: MenuCheckboxItemProps) {
  return <Linha {...props} papel="checkbox" checked={checked} closeMenuOnClick={false} leftSection={marca(checked)} onPress={() => onChange?.(!checked)} />;
}

export interface MenuRadioGroupProps {
  /** O valor do Menu.RadioItem marcado. */
  value?: string | null | undefined;
  /** Chamado com o valor do item escolhido. A folha continua aberta. */
  onChange?: ((value: string) => void) | undefined;
  /** Os Menu.RadioItem. */
  children?: ReactNode;
}

const RadioContext = createContext<Omit<MenuRadioGroupProps, "children">>({});

/** Grupo de Menu.RadioItem: só um marcado por vez (ordenar por, densidade). */
export function MenuRadioGroup({ value, onChange, children }: MenuRadioGroupProps) {
  return <RadioContext value={{ value, onChange }}><View accessibilityRole="radiogroup">{children}</View></RadioContext>;
}

export interface MenuRadioItemProps extends Omit<MenuItemProps, "leftSection" | "closeMenuOnClick" | "onPress"> {
  /** O valor deste item no Menu.RadioGroup. */
  value: string;
}

/** Uma opção de um Menu.RadioGroup. Escolher não fecha a folha. */
export function MenuRadioItem({ value, ...props }: MenuRadioItemProps) {
  const grupo = useContext(RadioContext);
  const ligado = grupo.value === value;
  return <Linha {...props} papel="radio" checked={ligado} closeMenuOnClick={false} leftSection={marca(ligado)} onPress={() => grupo.onChange?.(value)} />;
}

interface Nivel {
  label: ReactNode;
  children: ReactNode;
}
const SubContext = createContext<(nivel: Nivel) => void>(() => undefined);

export interface MenuSubProps extends Omit<MenuItemProps, "rightSection" | "closeMenuOnClick" | "onPress" | "children"> {
  /** O texto do item que abre o submenu ("Exportar"); vira o título do submenu na folha. */
  label: ReactNode;
  /** Os itens do submenu: Menu.Item, Menu.CheckboxItem, outro Menu.Sub… */
  children?: ReactNode;
}

/** Item com seta que, no celular, troca a folha pelos itens do submenu, com "Voltar" em cima. Escolher um item final fecha a folha. */
export function MenuSub({ label, children, ...item }: MenuSubProps) {
  const abrir = useContext(SubContext);
  return <MenuItem {...item} rightSection={<Icon name="chevron-right" size="sm" />} closeMenuOnClick={false} onPress={() => abrir({ label, children })}>{label}</MenuItem>;
}

/** Título de um grupo. */
export function MenuLabel({ children }: { children?: string }) {
  const { colors: c } = useCountifyTheme();
  return <RNText accessibilityRole="header" style={{ color: c.text2, fontSize: fontSize.xs, fontFamily: nativeFontFamily[700], letterSpacing: fontSize.xs * overlineTracking, textTransform: "uppercase", paddingTop: space[2] }}>{children}</RNText>;
}

/** Linha entre grupos. */
export function MenuDivider() {
  const { colors: c } = useCountifyTheme();
  return <View style={{ borderTopWidth: borderWidth.thin, borderColor: c.divider, marginVertical: space[1] }} />;
}

/** A lista do menu, numa folha. Um Menu.Sub troca a lista pela dele; "Voltar" volta um nível. */
export function MenuDropdown({ children }: { children?: ReactNode }) {
  const { aberto } = usePopoverContext();
  const messages = useMessages();
  const { colors: c } = useCountifyTheme();
  const [pilha, setPilha] = useState<Nivel[]>([]);
  // a folha fechada volta a abrir no primeiro nível
  if (!aberto && pilha.length) setPilha([]);
  const atual = pilha.at(-1);
  return (
    <PopoverDropdown>
      <SubContext value={(nivel) => setPilha([...pilha, nivel])}>
        <View accessibilityRole="menu">
          {atual ? (
            <>
              <ContentColor value={c.accent}>
                <UnstyledButton
                  accessibilityRole="button"
                  accessibilityLabel={messages.back}
                  onPress={() => setPilha(pilha.slice(0, -1))}
                  style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: touchTarget }, pressed && { opacity: state.pressedOpacity }]}
                >
                  <Icon name="back" size="sm" />
                  <RNText style={{ color: c.accent, fontSize: fontSize.md, fontFamily: nativeFontFamily[500] }}>{messages.back}</RNText>
                </UnstyledButton>
              </ContentColor>
              {typeof atual.label === "string" && <MenuLabel>{atual.label}</MenuLabel>}
              {atual.children}
            </>
          ) : (
            children
          )}
        </View>
      </SubContext>
    </PopoverDropdown>
  );
}

export interface MenuProps extends PopoverProps {
  /** O que abre a folha. "click": o toque no Menu.Target. "context": menu de contexto; no celular não há clique direito, então abre no toque longo e o toque comum segue do alvo. Padrão: "click". */
  trigger?: "click" | "context" | undefined;
}

const TriggerContext = createContext<"click" | "context">("click");

type Alvo = ReactElement<{ onPress?: ((e: GestureResponderEvent) => void) | undefined; onLongPress?: ((e: GestureResponderEvent) => void) | undefined; accessibilityState?: object | undefined }>;

/** O elemento que abre a folha: no toque ou, com trigger="context", no toque longo. */
export function MenuTarget({ children }: { children: Alvo }) {
  const trigger = useContext(TriggerContext);
  const { setAberto, desligado } = usePopoverContext();
  if (trigger === "click") return <PopoverTarget>{children}</PopoverTarget>;
  return cloneElement(children, {
    onLongPress: (e: GestureResponderEvent) => {
      children.props.onLongPress?.(e);
      if (!desligado) setAberto(true);
    },
  });
}

function MenuRoot(props: MenuProps) {
  const { trigger = "click", ...p } = useComponentProps("Menu", {}, props);
  return <TriggerContext value={trigger}><Popover {...p} /></TriggerContext>;
}

/** Menu de ações: no celular, uma folha com as ações em linhas de 56. */
export const Menu = Object.assign(MenuRoot, {
  Target: MenuTarget,
  Dropdown: MenuDropdown,
  Item: MenuItem,
  Label: MenuLabel,
  Divider: MenuDivider,
  Sub: MenuSub,
  CheckboxItem: MenuCheckboxItem,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
});
