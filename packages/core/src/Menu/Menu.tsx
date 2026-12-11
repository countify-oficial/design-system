/* eslint-disable react-hooks/refs, @typescript-eslint/unbound-method -- Floating UI: refs.setReference e refs.setFloating são
   callback refs (funções soltas), não leitura de .current; é o uso documentado da biblioteca. */
import { useId } from "@countify-oficial/hooks";
import { useComponentProps } from "@countify-oficial/provider";
import type { ColorRole } from "@countify-oficial/tokens";
import {
  FloatingFocusManager,
  FloatingList,
  FloatingNode,
  FloatingPortal,
  FloatingTree,
  safePolygon,
  useClick,
  useDismiss,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useFloatingTree,
  useHover,
  useInteractions,
  useListItem,
  useListNavigation,
  useMergeRefs,
  useRole,
  useTypeahead,
  type VirtualElement,
} from "@floating-ui/react";
import {
  cloneElement,
  createContext,
  type KeyboardEvent,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { flushSync } from "react-dom";
import { Icon } from "../Icon/Icon";
import { usePopoverBase, type FloatingOptions } from "../Popover/usePopover";
import { colorVar, useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import classes from "./Menu.module.css";

export interface MenuProps extends FloatingOptions {
  /** Fecha ao escolher um item. Padrão: true. */
  closeOnItemClick?: boolean | undefined;
  disabled?: boolean | undefined;
  id?: string | undefined;
  /**
   * O que abre o menu. "click": o clique no Menu.Target (um botão). "context": menu de contexto; o Menu.Target vira a
   * área-alvo e o menu abre no ponto do clique direito, ou no elemento focado com Shift+F10 ou a tecla Menu. Deixe
   * algo focável dentro da área (ou a própria área com tabIndex) para quem usa o teclado. Padrão: "click".
   */
  trigger?: "click" | "context" | undefined;
  /** Menu.Target e Menu.Dropdown. */
  children?: ReactNode;
}

type Valor = ReturnType<typeof usePopoverBase> & {
  getReferenceProps: (p?: Record<string, unknown>) => Record<string, unknown>;
  getFloatingProps: (p?: Record<string, unknown>) => Record<string, unknown>;
  getItemProps: (p?: Record<string, unknown>) => Record<string, unknown>;
  ativo: number | null;
  elementos: React.RefObject<(HTMLElement | null)[]>;
  rotulos: React.RefObject<(string | null)[]>;
  fecharAoEscolher: boolean;
  /** Fecha o menu de fora (e com ele os submenus): o que um item final faz ao ser escolhido. */
  fecharTudo: () => void;
  /** Esta é a lista de um Menu.Sub. */
  sub: boolean;
  nodeId: string | undefined;
  id: string;
  contexto: boolean;
  desligado: boolean;
  abrirNoContexto: (
    referencia: Element | VirtualElement,
    porTeclado: boolean,
  ) => void;
  /** Menu de contexto: a área (o Menu.Target) e para onde o foco volta ao fechar. */
  area: React.RefObject<HTMLElement | null>;
  retorno: React.RefObject<HTMLElement | null>;
};

const MenuContext = createContext<Valor | null>(null);
function useMenuContext(): Valor {
  const c = useContext(MenuContext);
  if (!c)
    throw new Error("Menu.Target, Dropdown e Item ficam dentro de um Menu");
  return c;
}

type Alvo = ReactElement<
  Record<string, unknown> & {
    ref?: Ref<unknown>;
    onContextMenu?: (e: MouseEvent) => void;
    onKeyDown?: (e: KeyboardEvent) => void;
    onPointerDown?: (e: unknown) => void;
  }
>;

/** O botão que abre o menu (um só filho); com trigger="context", a área onde o clique direito abre o menu. */
export function MenuTarget({ children }: { children: Alvo }) {
  const c = useMenuContext();
  const ref = useMergeRefs([c.contexto ? c.area : c.refs.setReference, children.props.ref]);
  // Shift+F10 abre pelo keydown; o navegador ainda pode mandar o contextmenu dele depois, que não deve mover o menu
  const abertoPorTecla = useRef(false);
  if (!c.contexto)
    return cloneElement(children, c.getReferenceProps(c.comCursor({ ...children.props, ref })));
  const p = children.props;
  return cloneElement(children, {
    ref,
    onPointerDown: (e: unknown) => {
      abertoPorTecla.current = false;
      p.onPointerDown?.(e);
    },
    onContextMenu: (e: MouseEvent) => {
      p.onContextMenu?.(e);
      if (c.desligado || e.defaultPrevented) return;
      e.preventDefault();
      if (abertoPorTecla.current) {
        abertoPorTecla.current = false;
        return;
      }
      const { clientX: x, clientY: y } = e;
      // um ponto sem tamanho no cursor: o flip e o shift do usePopoverBase o mantêm na tela
      const ponto = { x, y, top: y, left: x, right: x, bottom: y, width: 0, height: 0 };
      c.abrirNoContexto({ getBoundingClientRect: () => ponto }, false);
    },
    onKeyDown: (e: KeyboardEvent) => {
      p.onKeyDown?.(e);
      if (c.desligado || e.defaultPrevented) return;
      if (!((e.shiftKey && e.key === "F10") || e.key === "ContextMenu")) return;
      e.preventDefault();
      abertoPorTecla.current = true;
      c.abrirNoContexto(e.target as Element, true);
    },
  });
}

/** A lista do menu. */
export function MenuDropdown(
  props: StylesApiProps<"dropdown"> &
    Omit<ComponentPropsWithRef<"div">, "className" | "style">,
) {
  const c = useMenuContext();
  const { children, className, style, classNames, styles, ...rest } =
    useComponentProps("MenuDropdown", {}, props);
  const getStyles = useStyles(
    "Menu",
    { dropdown: classes["dropdown"] ?? "" },
    { className, style, classNames, styles },
    "dropdown",
  );
  if (!c.animacao.isMounted) return null;
  const { className: classe, style: estilo } = getStyles("dropdown");
  return (
    // sem guardas de Tab: no menu, o Tab fecha tudo (onKeyDown abaixo), então a ordem do Tab não importa; as guardas
    // ficariam no lugar do Menu na página (dentro de um Button.Group, por exemplo) e o axe as acusa (aria-hidden-focus)
    <FloatingPortal preserveTabOrder={false}>
      <FloatingFocusManager
        context={c.context}
        modal={false}
        guards={false}
        // o submenu aberto pelo mouse não puxa o foco; pelo teclado, a navegação da lista leva ao primeiro item
        initialFocus={c.sub ? -1 : 0}
        returnFocus={c.contexto ? c.retorno : true}
      >
        <div
          ref={c.refs.setFloating}
          {...c.getFloatingProps({
            ...c.comCursor(rest),
            id: c.id,
            // Tab e Shift+Tab fecham o menu e os submenus; o foco volta ao botão (APG: o menu não fica na ordem do Tab)
            onKeyDown: (e: KeyboardEvent) => {
              if (e.key !== "Tab") return;
              e.preventDefault();
              c.fecharTudo();
            },
            // no menu de contexto o useRole fica desligado (não há botão que o nomeie); o papel vem daqui
            ...(c.contexto && {
              role: "menu",
              onContextMenu: (e: MouseEvent) => e.preventDefault(),
            }),
          })}
          className={classe}
          style={{
            ...c.floatingStyles,
            ...c.larguraFixa,
            ...estilo,
            ...c.animacao.styles,
          }}
        >
          <FloatingList elementsRef={c.elementos} labelsRef={c.rotulos}>
            {children}
          </FloatingList>
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
}

export interface MenuItemProps
  extends
    StylesApiProps<"item" | "itemLabel" | "itemSection">,
    Omit<ComponentPropsWithRef<"button">, "className" | "style" | "color"> {
  /** Ícone antes do texto. */
  leftSection?: ReactNode;
  /** Atalho ou seta depois do texto. */
  rightSection?: ReactNode;
  /** Papel de cor (down para "Excluir"). */
  color?: ColorRole | undefined;
  /** Mantém o menu aberto ao escolher este item. */
  closeMenuOnClick?: boolean | undefined;
  disabled?: boolean | undefined;
  children?: ReactNode;
}

/** Um item do menu (setas andam, letras buscam, Enter escolhe). */
export function MenuItem(props: MenuItemProps) {
  const c = useMenuContext();
  const {
    ref: refExterno,
    leftSection,
    rightSection,
    color,
    closeMenuOnClick,
    disabled,
    onClick,
    children,
    className,
    style,
    classNames,
    styles,
    ...rest
  } = useComponentProps("MenuItem", {}, props);
  const getStyles = useStyles(
    "MenuItem",
    {
      item: classes["item"] ?? "",
      itemLabel: classes["itemLabel"] ?? "",
      itemSection: classes["itemSection"] ?? "",
    },
    { className, style, classNames, styles },
    "item",
  );
  const item = useListItem({
    label: disabled ? null : typeof children === "string" ? children : null,
  });
  const ref = useMergeRefs([item.ref, refExterno]);
  const index = item.index;
  const ativo = c.ativo === index;
  return (
    <UnstyledButton
      ref={ref}
      role="menuitem"
      tabIndex={ativo ? 0 : -1}
      disabled={disabled}
      data-active={ativo || undefined}
      {...c.getItemProps({
        ...rest,
        onClick: (e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (closeMenuOnClick ?? c.fecharAoEscolher) c.fecharTudo();
        },
      })}
      {...getStyles(
        "item",
        color ? { "--item-color": colorVar(color) } : undefined,
      )}
    >
      {leftSection !== undefined && (
        <span {...getStyles("itemSection")}>{leftSection}</span>
      )}
      <span {...getStyles("itemLabel")}>{children}</span>
      {rightSection !== undefined && (
        <span {...getStyles("itemSection")}>{rightSection}</span>
      )}
    </UnstyledButton>
  );
}

/** Título de um grupo de itens. */
export function MenuLabel({ children }: { children?: ReactNode }) {
  return (
    <div role="presentation" className={classes["label"]}>
      {children}
    </div>
  );
}

/** Linha entre grupos. */
export function MenuDivider() {
  return <div role="separator" className={classes["divider"]} />;
}

/** Estado, posição e teclado de uma lista: a do Menu ou, com pai, a de um Menu.Sub. */
function useMenu(
  {
    closeOnItemClick = true,
    disabled,
    id,
    position,
    trigger = "click",
    ...opcoes
  }: Omit<MenuProps, "children">,
  pai?: Valor,
): Valor {
  const contexto = trigger === "context";
  const sub = !!pai;
  const base = useId(id);
  const nodeId = useFloatingNodeId();
  const paiId = useFloatingParentNodeId();
  const arvore = useFloatingTree();
  // o menu de contexto nasce colado no ponto do clique (sem a distância do botão); o submenu, ao lado do item
  const p = usePopoverBase({
    ...opcoes,
    nodeId,
    offset: opcoes.offset ?? (contexto ? 0 : sub ? "xs" : undefined),
    position: position ?? (sub ? "right-start" : "bottom-start"),
    // na tela estreita não cabe ao lado de nenhum dos dois: abre embaixo (ou em cima) do item, por cima do menu de fora
    fallbackPlacements: sub ? ["left-start", "bottom-start", "top-start"] : undefined,
  });
  const elementos = useRef<(HTMLElement | null)[]>([]);
  const rotulos = useRef<(string | null)[]>([]);
  const [ativo, setAtivo] = useState<number | null>(null);
  // aberto pelo teclado, o foco vai ao primeiro item; pelo mouse, à lista (como no Menu de botão)
  const [porTeclado, setPorTeclado] = useState(false);
  const area = useRef<HTMLElement | null>(null);
  const retorno = useRef<HTMLElement | null>(null);
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions(
    [
      // o submenu abre ao passar o mouse; o safePolygon o deixa aberto enquanto o mouse atravessa até ele
      useHover(p.context, { enabled: sub && !disabled, handleClose: safePolygon() }),
      useClick(p.context, { enabled: !disabled && !contexto, toggle: !sub }),
      useDismiss(p.context),
      useRole(p.context, { role: "menu", enabled: !contexto }),
      useListNavigation(p.context, {
        listRef: elementos,
        activeIndex: ativo,
        onNavigate: setAtivo,
        loop: true,
        // no submenu, seta para a direita abre e seta para a esquerda fecha e volta ao item
        nested: sub,
        focusItemOnOpen: contexto ? porTeclado : "auto",
      }),
      useTypeahead(p.context, {
        listRef: rotulos,
        activeIndex: ativo,
        onMatch: (i) => p.aberto && setAtivo(i),
      }),
    ],
  );
  // abrir um submenu fecha o vizinho (aberto pelo clique, ele não fecha quando o mouse sai)
  const { aberto, setAberto } = p;
  useEffect(() => {
    if (!sub || !arvore) return;
    const fechar = (e: { nodeId: string; paiId: string | null }) => {
      if (e.nodeId !== nodeId && e.paiId === paiId) setAberto(false);
    };
    arvore.events.on("menuopen", fechar);
    return () => arvore.events.off("menuopen", fechar);
  }, [sub, arvore, nodeId, paiId, setAberto]);
  useEffect(() => {
    if (sub && aberto) arvore?.events.emit("menuopen", { nodeId, paiId });
  }, [sub, aberto, arvore, nodeId, paiId]);
  return {
    ...p,
    getReferenceProps,
    getFloatingProps,
    getItemProps,
    ativo,
    elementos,
    rotulos,
    fecharAoEscolher: pai ? pai.fecharAoEscolher : closeOnItemClick,
    fecharTudo: pai ? pai.fecharTudo : () => setAberto(false),
    sub,
    nodeId,
    id: base,
    contexto,
    desligado: !!disabled,
    area,
    retorno,
    abrirNoContexto: (referencia, teclado) => {
      // o menu de contexto não tem botão: o foco volta ao que estava focado antes de abrir ou, se nada (clique direito
      // no fundo da área), à área (ou ao primeiro focável dela). Com o menu aberto, o foco já está nele: não troca.
      const ativo = document.activeElement;
      if (!aberto) retorno.current = ativo instanceof HTMLElement && ativo !== document.body ? ativo : area.current;
      // o useListNavigation lê focusItemOnOpen enquanto o menu está fechado: grava antes de abrir
      flushSync(() => setPorTeclado(teclado));
      p.refs.setPositionReference(referencia);
      setAberto(true);
    },
  };
}

export interface MenuSubProps
  extends Omit<MenuItemProps, "rightSection" | "closeMenuOnClick" | "children"> {
  /** O texto do item que abre o submenu ("Exportar"). */
  label: ReactNode;
  /** Os itens do submenu: Menu.Item, Menu.CheckboxItem, outro Menu.Sub… */
  children?: ReactNode;
}

/**
 * Item com seta que abre outro menu ao lado: com o mouse em cima, clique, Enter, Espaço ou seta para a direita.
 * Seta para a esquerda e Esc fecham o submenu e voltam ao item. Escolher um item final fecha tudo.
 */
export function MenuSub({ label, children, ref, ...item }: MenuSubProps) {
  const pai = useMenuContext();
  const menu = useMenu({ disabled: item.disabled }, pai);
  const refAlvo = useMergeRefs([menu.refs.setReference, ref]);
  return (
    <FloatingNode id={menu.nodeId}>
      <MenuItem
        {...menu.getReferenceProps({ ...item, ref: refAlvo })}
        rightSection={<Icon name="chevron-right" size="sm" />}
        closeMenuOnClick={false}
      >
        {label}
      </MenuItem>
      <MenuContext value={menu}>
        <MenuDropdown>{children}</MenuDropdown>
      </MenuContext>
    </FloatingNode>
  );
}

/** O check (ou, no rádio, o ponto) na coluna do ícone; desmarcado, um espaço do mesmo tamanho (os textos ficam alinhados). */
function Marca({ ligado, radio = false }: { ligado: boolean; radio?: boolean }) {
  return <Icon name={radio ? "point" : "check"} variant={radio ? "filled" : "outline"} size="sm" className={ligado ? undefined : classes["vazio"]} />;
}

export interface MenuCheckboxItemProps
  extends Omit<MenuItemProps, "leftSection" | "closeMenuOnClick" | "onChange"> {
  /** Marcado: mostra o check. Padrão: false. */
  checked?: boolean | undefined;
  /** Chamado ao marcar ou desmarcar, com o valor novo. O menu continua aberto. */
  onChange?: ((checked: boolean) => void) | undefined;
}

/** Item que liga e desliga (as colunas visíveis de uma lista). Marcar não fecha o menu. */
export function MenuCheckboxItem({ checked = false, onChange, onClick, ...props }: MenuCheckboxItemProps) {
  return (
    <MenuItem
      {...props}
      role="menuitemcheckbox"
      aria-checked={checked}
      closeMenuOnClick={false}
      leftSection={<Marca ligado={checked} />}
      onClick={(e) => {
        onClick?.(e);
        onChange?.(!checked);
      }}
    />
  );
}

export interface MenuRadioGroupProps
  extends Omit<ComponentPropsWithRef<"div">, "onChange" | "defaultValue"> {
  /** O valor do Menu.RadioItem marcado. */
  value?: string | null | undefined;
  /** Chamado com o valor do item escolhido. O menu continua aberto. */
  onChange?: ((value: string) => void) | undefined;
}

const RadioContext = createContext<Pick<MenuRadioGroupProps, "value" | "onChange">>({});

/** Grupo de Menu.RadioItem: só um marcado por vez (ordenar por, densidade). */
export function MenuRadioGroup({ value, onChange, ...rest }: MenuRadioGroupProps) {
  return (
    <RadioContext value={{ value, onChange }}>
      <div role="group" {...rest} />
    </RadioContext>
  );
}

export interface MenuRadioItemProps
  extends Omit<MenuItemProps, "leftSection" | "closeMenuOnClick" | "value"> {
  /** O valor deste item no Menu.RadioGroup. */
  value: string;
}

/** Uma opção de um Menu.RadioGroup. Escolher não fecha o menu. */
export function MenuRadioItem({ value, onClick, ...props }: MenuRadioItemProps) {
  const grupo = useContext(RadioContext);
  const ligado = grupo.value === value;
  return (
    <MenuItem
      {...props}
      role="menuitemradio"
      aria-checked={ligado}
      closeMenuOnClick={false}
      leftSection={<Marca ligado={ligado} radio />}
      onClick={(e) => {
        onClick?.(e);
        grupo.onChange?.(value);
      }}
    />
  );
}

function MenuArvore(props: MenuProps) {
  const { children, ...opcoes } = useComponentProps("Menu", {}, props);
  const menu = useMenu(opcoes);
  return (
    <FloatingNode id={menu.nodeId}>
      <MenuContext value={menu}>{children}</MenuContext>
    </FloatingNode>
  );
}

/** Menu de ações que abre num botão (Editar, Duplicar, Excluir). */
function MenuRoot(props: MenuProps) {
  // a árvore liga o menu aos submenus: o clique e o foco dentro de um submenu não contam como "fora" do menu
  return (
    <FloatingTree>
      <MenuArvore {...props} />
    </FloatingTree>
  );
}

/**
 * Menu: Menu.Target, Menu.Dropdown, Menu.Item, Menu.Label, Menu.Divider, Menu.Sub (submenu), Menu.CheckboxItem e
 * Menu.RadioGroup com Menu.RadioItem (itens marcáveis).
 */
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
