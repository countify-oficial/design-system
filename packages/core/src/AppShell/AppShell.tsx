import { useComponentProps, useMessages } from "@countify-oficial/provider";
import type { IconName } from "@countify-oficial/tokens";
import { useMergeRefs } from "@floating-ui/react";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ElementType, type MouseEvent, type ReactNode } from "react";
import { Avatar } from "../Avatar/Avatar";
import { Drawer } from "../Drawer/Drawer";
import { Text } from "../Text/Text";
import { Icon } from "../Icon/Icon";
import { keepInView } from "../keepInView";
import type { PolymorphicProps } from "../polymorphic";
import { useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import { SidebarCollapsed, SidebarMotion } from "./collapsed";
import classes from "./AppShell.module.css";

const Lugar = createContext<"header" | "tabs">("tabs");

export type AppShellProps = StylesApiProps & Omit<ComponentPropsWithRef<"div">, "className" | "style">;

/** A moldura do app: AppShell.Header ou AppShell.Sidebar com AppShell.Body (computador), AppShell.Main e AppShell.TabBar (celular). */
function AppShellRoot(props: AppShellProps) {
  const { className, style, classNames, styles, ...rest } = useComponentProps("AppShell", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  return <div {...rest} {...getStyles("root")} />;
}

export interface AppShellHeaderProps extends StylesApiProps<"header" | "logo" | "menu" | "end">, Omit<ComponentPropsWithRef<"header">, "className" | "style"> {
  /** A marca, à esquerda. */
  logo?: ReactNode;
  /** À direita: o seletor de conta e o avatar. */
  end?: ReactNode;
  /** Os AppShell.NavItem do menu. */
  children?: ReactNode;
}

/** Cabeçalho de 64 do computador (a partir de 600): marca, menu e, à direita, conta e usuário. */
export function AppShellHeader(props: AppShellHeaderProps) {
  const messages = useMessages();
  const { logo, end, children, className, style, classNames, styles, ...rest } = useComponentProps("AppShellHeader", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  return (
    <header {...rest} {...getStyles("header")}>
      {logo !== undefined && <div {...getStyles("logo")}>{logo}</div>}
      <nav aria-label={messages.sections}>
        <ul {...getStyles("menu")}>
          <Lugar value="header">{children}</Lugar>
        </ul>
      </nav>
      {end !== undefined && <div {...getStyles("end")}>{end}</div>}
    </header>
  );
}

export interface AppShellSidebarProps extends StylesApiProps<"sidebar" | "sidebarLogo" | "sidebarMenu">, Omit<ComponentPropsWithRef<"aside">, "className" | "style"> {
  /** A marca do programa, em cima. Recolhido, passe só o símbolo. */
  logo?: ReactNode;
  /** Recolhido: uma faixa de 78 em que cada NavLink vira o ícone dele e abre os filhos ao lado. */
  collapsed?: boolean | undefined;
  /** Com ela, a marca vira o botão que recolhe e abre o menu (sem marca, um ícone). Quem guarda a escolha é o programa. */
  onCollapsedChange?: ((collapsed: boolean) => void) | undefined;
  /** Embaixo, fixo: a pessoa e a conta. */
  end?: ReactNode;
  /** Os NavLink `size="sm"`, numa Stack. */
  children?: ReactNode;
}

/** Menu lateral de 264 do computador (a partir de 600), no lugar do cabeçalho: marca, menu que rola e, embaixo, a pessoa. */
export function AppShellSidebar(props: AppShellSidebarProps) {
  const messages = useMessages();
  const { logo, collapsed = false, onCollapsedChange, end, children, className, style, classNames, styles, ...rest } = useComponentProps("AppShellSidebar", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  const menu = useRef<HTMLElement>(null);
  const atual = useRef<Element>(null);
  // em tela baixa, a seção atual fica à vista quando ela muda; sem dependências, porque quem a marca são os filhos
  useEffect(() => {
    const item = menu.current?.querySelector<HTMLElement>("[aria-current]") ?? menu.current?.querySelector<HTMLElement>("[data-active]") ?? null;
    if (menu.current && item && item !== atual.current) keepInView(menu.current, item, false); // o menu só rola na vertical: abrindo, os nomes ainda não cabem
    atual.current = item;
  });
  // Abrindo: a largura cresce e os nomes surgem. Fechando: os nomes somem enquanto ela encolhe, e só no fim o menu
  // vira o de ícones (com a marca de recolhido surgindo). A primeira vez não anima.
  const [antes, setAntes] = useState(collapsed);
  const [fase, setFase] = useState<"abrindo" | "fechando" | "fechou" | null>(null);
  if (antes !== collapsed) {
    setAntes(collapsed);
    setFase(collapsed ? "fechando" : "abrindo");
  }
  // a marca do menu aberto, que fica enquanto ele fecha; num ref, porque a marca escrita no JSX muda a cada render
  const logoAberto = useRef(logo);
  useLayoutEffect(() => {
    if (!collapsed) logoAberto.current = logo;
  });
  const recolhido = collapsed && fase !== "fechando";
  // a barra de rolagem some enquanto o menu anda; onde ela ocupa espaço (Windows, Safari com mouse), o texto fica na
  // largura de antes, para o nome longo não quebrar a linha de outro jeito
  const barra = useRef(0);
  useEffect(() => {
    if (fase === null && !collapsed && menu.current) barra.current = menu.current.offsetWidth - menu.current.clientWidth;
  });
  useLayoutEffect(() => {
    menu.current?.style.setProperty("--sidebar-scrollbar", `${barra.current}px`);
  }, [fase]);
  // sem movimento (prefers-reduced-motion) a transição dura 0 e o transitionend não vem
  useEffect(() => {
    if (fase === null) return;
    const t = setTimeout(() => setFase(null), 1000);
    return () => clearTimeout(t);
  }, [fase]);
  const acao = collapsed ? messages.openMenu : messages.collapseMenu;
  return (
    <aside
      data-collapsed={recolhido || undefined}
      data-closing={fase === "fechando" || undefined}
      data-animating={fase !== null || undefined}
      {...rest}
      onTransitionEnd={(e) => {
        rest.onTransitionEnd?.(e);
        if (e.target === e.currentTarget && e.propertyName === "width") setFase(fase === "fechando" ? "fechou" : null);
      }}
      onAnimationEnd={(e) => {
        rest.onAnimationEnd?.(e);
        if (fase === "fechou") setFase(null);
      }}
      {...getStyles("sidebar")}
    >
      {onCollapsedChange ? (
        <UnstyledButton aria-label={acao} title={acao} aria-expanded={!collapsed} onClick={() => onCollapsedChange(!collapsed)} {...getStyles("sidebarLogo")}>
          {/* sem marca, o ícone de recolher no lugar dela */}
          {/* eslint-disable-next-line react-hooks/refs -- só lida enquanto fecha, e o ref é escrito no commit anterior */}
          {(collapsed && !recolhido ? logoAberto.current : logo) ?? <Icon name={collapsed ? "layout-sidebar-left-expand" : "layout-sidebar-left-collapse"} />}
        </UnstyledButton>
      ) : (
        logo !== undefined && <div {...getStyles("sidebarLogo")}>{logo}</div>
      )}
      <nav ref={menu} aria-label={messages.sections} {...getStyles("sidebarMenu")}>
        <SidebarMotion value={fase === "abrindo" ? "opening" : fase === "fechando" ? "closing" : null}>
          <SidebarCollapsed value={recolhido}>{children}</SidebarCollapsed>
        </SidebarMotion>
      </nav>
      {/* o pé recolhe junto: um NavLink nele (o modo claro e escuro) também vira só o ícone */}
      <SidebarMotion value={fase === "abrindo" ? "opening" : fase === "fechando" ? "closing" : null}>
        <SidebarCollapsed value={recolhido}>{end}</SidebarCollapsed>
      </SidebarMotion>
    </aside>
  );
}

export type AppShellBodyProps = StylesApiProps<"body"> & Omit<ComponentPropsWithRef<"div">, "className" | "style">;

/** Ao lado do AppShell.Sidebar: o AppShell.Topbar e o AppShell.Main, um embaixo do outro. */
export function AppShellBody(props: AppShellBodyProps) {
  const { className, style, classNames, styles, ...rest } = useComponentProps("AppShellBody", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  return <div {...rest} {...getStyles("body")} />;
}

export interface AppShellTopbarProps extends StylesApiProps<"topbar" | "topbarRow" | "topbarEnd">, Omit<ComponentPropsWithRef<"header">, "className" | "style"> {
  /** À direita: os botões de ícone (favoritos, avisos). */
  end?: ReactNode;
  /** Embaixo da barra e presas com ela: as telas abertas (PageTabs). */
  tabs?: ReactNode;
  /** À esquerda: a busca (Spotlight.Trigger). */
  children?: ReactNode;
}

/** Barra de 64 no alto do AppShell.Body, só no computador (a partir de 600). */
export function AppShellTopbar(props: AppShellTopbarProps) {
  const { end, tabs, children, className, style, classNames, styles, ...rest } = useComponentProps("AppShellTopbar", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  return (
    <header {...rest} {...getStyles("topbar")}>
      <div {...getStyles("topbarRow")}>
        {children}
        {end !== undefined && <div {...getStyles("topbarEnd")}>{end}</div>}
      </div>
      {tabs}
    </header>
  );
}

export type AppShellMainProps = StylesApiProps<"main"> & Omit<ComponentPropsWithRef<"main">, "className" | "style">;

const TECLAS_DE_ROLAR = new Set([" ", "PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp"]);

/** O conteúdo da tela, com as margens de 20 (celular) e 32 (computador) e espaço para as abas embaixo. No computador, só ele rola. */
export function AppShellMain(props: AppShellMainProps) {
  const { ref, className, style, classNames, styles, ...rest } = useComponentProps("AppShellMain", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  const corpo = useRef<HTMLElement>(null);
  const refs = useMergeRefs([corpo, ref]);
  // sem nada em foco, o navegador rola a página, que não rola: a tecla vai para o corpo
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      const el = corpo.current;
      if (el && document.activeElement === document.body && TECLAS_DE_ROLAR.has(e.key) && el.scrollHeight > el.clientHeight) el.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, []);
  return <main tabIndex={-1} {...rest} ref={refs} {...getStyles("main")} />;
}

/** Quanto a página anda para valer como rolagem: o dedo parado treme alguns pixels. */
const ANDOU = 8;

/** Até quanto depois do último movimento do dedo a rolagem ainda é dele, em ms (o Chrome só avisa do dedo a cada 200). */
const DO_DEDO = 500;

/** Deslizando a página para baixo, `true`: as abas saem da frente. Voltam ao subir perto do começo (dono, 24/12/2026). */
function useSaiAoRolar(): boolean {
  const [fora, setFora] = useState(false);
  useEffect(() => {
    let antes = window.scrollY;
    // só o gesto esconde: o programa também rola a página (ao abrir um item), e aí as abas ficam
    let gesto = -Infinity;
    const aoDeslizar = () => {
      gesto = performance.now();
    };
    const aoRolar = () => {
      // o elástico do Safari passa do começo e do fim da página, e voltar dele não é rolar
      const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
      if (Math.abs(y - antes) < ANDOU) return;
      if (y > antes) setFora((f) => f || performance.now() - gesto < DO_DEDO);
      else if (y < window.innerHeight / 2) setFora(false);
      antes = y;
    };
    const ouve = { touchmove: aoDeslizar, wheel: aoDeslizar, scroll: aoRolar };
    for (const [evento, ao] of Object.entries(ouve)) window.addEventListener(evento, ao, { passive: true });
    return () => {
      for (const [evento, ao] of Object.entries(ouve)) window.removeEventListener(evento, ao);
    };
  }, []);
  return fora;
}

export interface AppShellTabBarProps extends StylesApiProps<"tabBar" | "tabs">, Omit<ComponentPropsWithRef<"nav">, "className" | "style"> {
  /** Os AppShell.NavItem (a identidade usa quatro). */
  children?: ReactNode;
}

/** Abas embaixo, no celular (abaixo de 600, ou deitado): saem ao rolar para baixo e voltam perto do começo da página. */
export function AppShellTabBar(props: AppShellTabBarProps) {
  const messages = useMessages();
  const { children, className, style, classNames, styles, ...rest } = useComponentProps("AppShellTabBar", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  const fora = useSaiAoRolar();
  return (
    <nav aria-label={messages.sections} data-away={fora || undefined} {...rest} {...getStyles("tabBar")}>
      <ul {...getStyles("tabs")}>
        <Lugar value="tabs">{children}</Lugar>
      </ul>
    </nav>
  );
}

export interface AppShellNavItemOwnProps extends StylesApiProps<"item" | "label"> {
  icon: IconName;
  label: string;
  /** A seção atual (fica ativa também nas subtelas dela). */
  active?: boolean | undefined;
  /** Contagem depois do nome, no cabeçalho (um Badge). As abas do celular não mostram. */
  badge?: ReactNode;
}

export type AppShellNavItemProps<C extends ElementType = "a"> = PolymorphicProps<C, AppShellNavItemOwnProps>;

/** Um item do menu: pílula com ícone e nome no cabeçalho; ícone sobre o nome nas abas. */
export function AppShellNavItem<C extends ElementType = "a">(props: AppShellNavItemProps<C>) {
  const lugar = useContext(Lugar);
  const { component, icon, label, active, badge, className, style, classNames, styles, ...rest } = useComponentProps("AppShellNavItem", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  const Componente: ElementType = component ?? "a";
  return (
    <li>
      <Componente aria-current={active ? "page" : undefined} data-place={lugar} {...rest} {...getStyles("item")}>
        <Icon name={icon} />
        {/* o nome some da tela entre 600 e 1279 (só ícones), mas fica para o leitor de tela */}
        <VisuallyHidden>{label}</VisuallyHidden>
        <span aria-hidden {...getStyles("label")}>{label}</span>
        {lugar === "header" && badge}
      </Componente>
    </li>
  );
}

export interface AppShellUserProps extends StylesApiProps<"user" | "userText">, Omit<ComponentPropsWithRef<"button">, "className" | "style" | "children"> {
  /** O nome da pessoa. */
  name: string;
  /** Embaixo do nome, em texto 2: a empresa ou a loja. */
  description?: ReactNode;
  /** No lugar do Avatar com as iniciais do nome. */
  avatar?: ReactNode;
}

/**
 * A pessoa no pé do AppShell.Sidebar (no `end`): avatar, nome e empresa; recolhido, só o avatar. É um botão: ponha num
 * Menu.Target para abrir a conta, e dê um aria-label ("Conta de Ana Lima"), porque recolhido o nome some.
 */
export function AppShellUser(props: AppShellUserProps) {
  const { name, description, avatar, className, style, classNames, styles, ...rest } = useComponentProps("AppShellUser", {}, props);
  const getStyles = useStyles("AppShell", classes, { className, style, classNames, styles });
  return (
    <UnstyledButton {...rest} {...getStyles("user")}>
      {avatar ?? <Avatar name={name} size="sm" aria-hidden />}
      <span {...getStyles("userText")}>
        <Text component="span" size="sm" weight="medium" truncate>{name}</Text>
        {description !== undefined && <Text component="span" size="xs" color="text2" truncate>{description}</Text>}
      </span>
    </UnstyledButton>
  );
}

export interface AppShellMoreProps {
  /** O nome da aba e o título da gaveta. Padrão: "Mais" do provider. */
  label?: string | undefined;
  /** Padrão: menu. */
  icon?: IconName | undefined;
  /** Aberta (controlado). Sem ela, a aba guarda o estado. */
  opened?: boolean | undefined;
  onOpenedChange?: ((opened: boolean) => void) | undefined;
  /** O que não coube nas abas: a busca, as telas abertas, o menu inteiro, a conta. */
  children?: ReactNode;
}

/** A última aba do AppShell.TabBar: abre o resto do menu numa gaveta, que fecha sozinha ao escolher um link. */
export function AppShellMore(props: AppShellMoreProps) {
  const messages = useMessages();
  const { label = messages.moreMenu, icon = "menu", opened, onOpenedChange, children } = useComponentProps("AppShellMore", {}, props);
  const [interno, setInterno] = useState(false);
  const aberta = opened ?? interno;
  const mudar = (v: boolean) => {
    if (opened === undefined) setInterno(v);
    onOpenedChange?.(v);
  };
  // o clique num link da gaveta leva a outra tela: a gaveta sai da frente
  const aoClicar = (e: MouseEvent) => {
    if ((e.target as Element).closest("a[href]")) mudar(false);
  };
  return (
    <>
      <AppShellNavItem component="button" type="button" icon={icon} label={label} aria-haspopup="dialog" aria-expanded={aberta} onClick={() => mudar(true)} />
      <Drawer opened={aberta} onClose={() => mudar(false)} title={label}>
        {/* o clique vem dos links de dentro, que já são do teclado */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div onClick={aoClicar}>{children}</div>
      </Drawer>
    </>
  );
}

/** AppShell com Header, Sidebar, Body, Topbar, Main, TabBar, NavItem, User e More. */
export const AppShell = Object.assign(AppShellRoot, {
  Header: AppShellHeader, Sidebar: AppShellSidebar, Body: AppShellBody, Topbar: AppShellTopbar, Main: AppShellMain, TabBar: AppShellTabBar, NavItem: AppShellNavItem,
  User: AppShellUser, More: AppShellMore,
});
