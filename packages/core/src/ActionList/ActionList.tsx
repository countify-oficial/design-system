import { useComponentProps } from "@countify-oficial/provider";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Text } from "../Text/Text";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./ActionList.module.css";

export type ActionListProps = StylesApiProps & Omit<ComponentPropsWithRef<"ul">, "className" | "style">;

/** Lista do que a pessoa tem a fazer (pendências do Início): cada ActionList.Item com ícone, texto e as ações à direita. */
function ActionListRoot(props: ActionListProps) {
  const { className, style, classNames, styles, ...rest } = useComponentProps("ActionList", {}, props);
  const getStyles = useStyles("ActionList", classes, { className, style, classNames, styles });
  return <ul {...rest} {...getStyles("root")} />;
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
