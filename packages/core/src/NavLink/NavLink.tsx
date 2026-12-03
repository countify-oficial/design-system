import { useControllableState } from "@countify-oficial/hooks";
import { useComponentProps } from "@countify-oficial/provider";
import { useContext, useEffect, useState, type ElementType, type ReactNode } from "react";
import { SidebarCollapsed, SidebarMotion } from "../AppShell/collapsed";
import { Collapse } from "../Collapse/Collapse";
import { Icon } from "../Icon/Icon";
import { Popover } from "../Popover/Popover";
import type { PolymorphicProps } from "../polymorphic";
import { useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import classes from "./NavLink.module.css";

export interface NavLinkOwnProps extends StylesApiProps<"root" | "section" | "body" | "label" | "description" | "chevron" | "children" | "flyout" | "flyoutTitle" | "railLabel"> {
  label: ReactNode;
  description?: ReactNode;
  /** Antes do texto: um ThemeIcon (o quadro de 40 do mockup) ou um Avatar. */
  leftSection?: ReactNode;
  /** Depois do texto: um valor, um Badge ou a seta (Icon chevron-right). */
  rightSection?: ReactNode;
  /** A tela atual (fundo da tinta e aria-current). */
  active?: boolean | undefined;
  disabled?: boolean | undefined;
  /** md: a linha de 64 do mockup. sm: a linha compacta do menu lateral (a altura do toque e a letra sm). Padrão: md. */
  size?: "sm" | "md" | undefined;
  /** Com filhos, a linha abre e fecha a lista de baixo (controlado). */
  opened?: boolean | undefined;
  defaultOpened?: boolean | undefined;
  onChange?: ((opened: boolean) => void) | undefined;
  /** NavLinks de baixo; a linha vira um botão que abre e fecha. */
  children?: ReactNode;
}

export type NavLinkProps<C extends ElementType = "a"> = PolymorphicProps<C, NavLinkOwnProps>;

/**
 * Linha de navegação de 64: ícone, título, descrição e o que vai à direita. Com filhos, abre um nível abaixo.
 * No AppShell.Sidebar recolhido fica só o ícone (o leftSection), e os filhos abrem ao lado.
 */
export function NavLink<C extends ElementType = "a">(props: NavLinkProps<C>) {
  const {
    component, label, description, leftSection, rightSection, active, disabled, size = "md", opened, defaultOpened, onChange, children, onClick,
    className, style, classNames, styles, ...rest
  } = useComponentProps("NavLink", {}, props);
  const getStyles = useStyles("NavLink", classes, { className, style, classNames, styles });
  const [aberto, setAberto] = useControllableState({ value: opened, defaultValue: defaultOpened ?? false, onChange });
  const recolhido = useContext(SidebarCollapsed);
  const movimento = useContext(SidebarMotion);
  // o menu lateral abrindo: o grupo aberto entra fechado e abre junto com a largura, no quadro seguinte
  const [eraRecolhido, setEraRecolhido] = useState(recolhido);
  const [segura, setSegura] = useState(false);
  if (eraRecolhido !== recolhido) {
    setEraRecolhido(recolhido);
    setSegura(!recolhido && movimento === "opening");
  }
  useEffect(() => {
    if (!segura) return;
    let quadro = requestAnimationFrame(() => (quadro = requestAnimationFrame(() => setSegura(false))));
    return () => cancelAnimationFrame(quadro);
  }, [segura]);
  const [aoLado, setAoLado] = useState(false);
  const temFilhos = children !== undefined && children !== null && children !== false;
  const conteudo = recolhido ? (
    <>
      {leftSection}
      <VisuallyHidden>{label}</VisuallyHidden>
      {/* só aparece no toque, que não tem a dica do mouse */}
      <span aria-hidden {...getStyles("railLabel")}>{label}</span>
    </>
  ) : (
    <>
      {leftSection !== undefined && <span {...getStyles("section")}>{leftSection}</span>}
      <span {...getStyles("body")}>
        <span {...getStyles("label")}>{label}</span>
        {description !== undefined && <span {...getStyles("description")}>{description}</span>}
      </span>
      {(rightSection !== undefined || temFilhos) && (
        <span data-position="right" {...getStyles("section")}>
          {rightSection}
          {temFilhos && <span {...getStyles("chevron")}><Icon name="chevron-right" size="xs" /></span>}
        </span>
      )}
    </>
  );
  const estado = { "data-active": active || undefined, "data-disabled": disabled || undefined, "data-size": size, "data-collapsed": recolhido || undefined, title: recolhido && typeof label === "string" ? label : undefined };
  if (temFilhos && recolhido) {
    return (
      <Popover opened={aoLado} onChange={setAoLado} position="right-start" disabled={disabled}>
        <Popover.Target>
          <UnstyledButton disabled={disabled} {...estado} {...getStyles("root")}>
            {conteudo}
          </UnstyledButton>
        </Popover.Target>
        <Popover.Dropdown
          aria-label={typeof label === "string" ? label : undefined}
          {...getStyles("flyout")}
          onClick={(e) => {
            // escolheu a tela: fecha
            if ((e.target as Element).closest("a")) setAoLado(false);
          }}
        >
          <span {...getStyles("flyoutTitle")}>{label}</span>
          <SidebarCollapsed value={false}>{children}</SidebarCollapsed>
        </Popover.Dropdown>
      </Popover>
    );
  }
  if (temFilhos) {
    return (
      // um item só para a Stack de fora: fechado, o Collapse não ganha o espaço entre os itens
      <div>
        <UnstyledButton
          aria-expanded={aberto}
          disabled={disabled}
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
            (onClick as ((e: React.MouseEvent<HTMLButtonElement>) => void) | undefined)?.(e);
            setAberto(!aberto);
          }}
          {...estado}
          {...getStyles("root")}
        >
          {conteudo}
        </UnstyledButton>
        {/* o menu lateral fechando: o grupo fecha junto com a largura (e volta aberto quando o menu abrir) */}
        <Collapse in={aberto && !segura && movimento !== "closing"} duration={movimento ? "slow" : undefined}>
          <div data-size={size} {...getStyles("children")}>{children}</div>
        </Collapse>
      </div>
    );
  }
  const Componente: ElementType = component ?? "a";
  return (
    <Componente
      aria-current={active ? "page" : undefined}
      aria-disabled={disabled || undefined}
      onClick={disabled ? (e: React.MouseEvent) => e.preventDefault() : onClick}
      {...rest}
      {...estado}
      {...getStyles("root")}
    >
      {conteudo}
    </Componente>
  );
}
