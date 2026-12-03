import { useComponentProps, useMessages } from "@countify-oficial/provider";
import type { IconName } from "@countify-oficial/tokens";
import { useEffect, useRef, type ComponentPropsWithRef, type ElementType } from "react";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { Icon } from "../Icon/Icon";
import { keepInView } from "../keepInView";
import type { PolymorphicProps } from "../polymorphic";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./PageTabs.module.css";

export interface PageTabsProps extends StylesApiProps<"root" | "list">, Omit<ComponentPropsWithRef<"nav">, "className" | "style"> {
  /** Nome da navegação. Padrão: "Telas abertas" do provider. */
  "aria-label"?: string | undefined;
}

/** As telas abertas do programa, uma aba por endereço, que a pessoa fecha. Para trocar painéis na mesma tela, use Tabs. */
function PageTabsRoot(props: PageTabsProps) {
  const messages = useMessages();
  const { children, className, style, classNames, styles, ...rest } = useComponentProps("PageTabs", {}, props);
  const getStyles = useStyles("PageTabs", classes, { className, style, classNames, styles });
  return (
    <nav aria-label={messages.openPages} {...rest} {...getStyles("root")}>
      <ul {...getStyles("list")}>{children}</ul>
    </nav>
  );
}

export interface PageTabOwnProps extends StylesApiProps<"tab" | "link" | "close"> {
  label: string;
  icon?: IconName | undefined;
  /** A tela que está na frente. */
  active?: boolean | undefined;
  /** Com ela, a aba ganha o X. */
  onClose?: (() => void) | undefined;
}

export type PageTabProps<C extends ElementType = "a"> = PolymorphicProps<C, PageTabOwnProps>;

/** Uma tela aberta: o link (component={Link} do roteador) e o X. */
export function PageTab<C extends ElementType = "a">(props: PageTabProps<C>) {
  const messages = useMessages();
  const { component, label, icon, active, onClose, className, style, classNames, styles, ...rest } = useComponentProps("PageTab", {}, props);
  const getStyles = useStyles("PageTab", classes, { className, style, classNames, styles }, "tab");
  const Componente: ElementType = component ?? "a";
  const aba = useRef<HTMLLIElement>(null);
  // a aba da frente fica à vista quando não cabem todas
  useEffect(() => {
    const faixa = aba.current?.closest("nav");
    if (active && aba.current && faixa) keepInView(faixa, aba.current);
  }, [active]);
  return (
    <li ref={aba} data-active={active || undefined} {...getStyles("tab")}>
      <Componente aria-current={active ? "page" : undefined} {...rest} {...getStyles("link")}>
        {icon && <Icon name={icon} size="xs" />}
        {label}
      </Componente>
      {onClose && (
        <ActionIcon aria-label={`${messages.close} ${label}`} color="text2" onClick={onClose} {...getStyles("close")}>
          <Icon name="close" size="xs" />
        </ActionIcon>
      )}
    </li>
  );
}

/** PageTabs com PageTabs.Tab. */
export const PageTabs = Object.assign(PageTabsRoot, { Tab: PageTab });
