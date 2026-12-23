import { useComponentProps } from "@countify-oficial/provider";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Text } from "../Text/Text";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./ActionList.module.css";

export interface ActionListProps extends StylesApiProps, Omit<ComponentPropsWithRef<"ul">, "className" | "style"> {
  /** Sem o recuo dos lados: as linhas começam e terminam com o resto do conteúdo, fora de um cartão próprio. */
  flush?: boolean | undefined;
}

/** Lista do que a pessoa tem a fazer (pendências do Início): cada ActionList.Item com ícone, texto e as ações à direita. */
function ActionListRoot(props: ActionListProps) {
  const { flush, className, style, classNames, styles, ...rest } = useComponentProps("ActionList", {}, props);
  const getStyles = useStyles("ActionList", classes, { className, style, classNames, styles });
  return <ul data-flush={flush || undefined} {...rest} {...getStyles("root")} />;
}

export interface ActionListItemProps extends StylesApiProps<"item" | "main" | "text" | "actions">, Omit<ComponentPropsWithRef<"li">, "className" | "style" | "title"> {
  /** Antes do texto: um ThemeIcon. */
  icon?: ReactNode;
  /** A linha de cima, em negrito médio. */
  title: ReactNode;
  /** A linha de baixo, em texto 2. */
  description?: ReactNode;
  /** À direita: um Badge e o botão (Abrir). */
  children?: ReactNode;
}

/** Uma linha do ActionList, com a divisória entre uma e outra. */
export function ActionListItem(props: ActionListItemProps) {
  const { icon, title, description, children, className, style, classNames, styles, ...rest } = useComponentProps("ActionListItem", {}, props);
  const getStyles = useStyles("ActionList", classes, { className, style, classNames, styles });
  return (
    <li {...rest} {...getStyles("item")}>
      <div {...getStyles("main")}>
        {icon}
        <div {...getStyles("text")}>
          <Text weight="medium">{title}</Text>
          {description !== undefined && <Text size="sm" color="text2">{description}</Text>}
        </div>
      </div>
      {children !== undefined && <div {...getStyles("actions")}>{children}</div>}
    </li>
  );
}

export const ActionList = Object.assign(ActionListRoot, { Item: ActionListItem });
