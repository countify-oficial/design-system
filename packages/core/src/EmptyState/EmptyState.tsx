import { useComponentProps, useMessages } from "@countify-oficial/provider";
import type { ElementType, ReactNode } from "react";
import { Button } from "../Button/Button";
import { Icon } from "../Icon/Icon";
import type { PolymorphicProps } from "../polymorphic";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./EmptyState.module.css";

export interface EmptyStateOwnProps extends StylesApiProps<"root" | "icon" | "title" | "description" | "actions"> {
  /**
   * empty: nada para mostrar. error: esta parte da tela não carregou (o resto segue): ícone de alerta, título padrão
   * `messages.loadFailed`, anunciado na hora (role="alert") e, com `onRetry`, o botão "Tentar de novo". Padrão: empty.
   */
  variant?: "empty" | "error" | undefined;
  /** Ícone acima do título (um Icon ou um ThemeIcon). Padrão: nenhum; no error, o de alerta. */
  icon?: ReactNode;
  /** O que falta ("Nenhuma análise salva") ou o que não carregou ("Não deu para carregar as vendas"). Padrão no error: "Esta parte não carregou". */
  title?: ReactNode;
  /** Uma linha a mais, em texto 2. */
  description?: ReactNode;
  /** A ação ("+ Nova análise"): um Button variant="dashed", por exemplo. */
  children?: ReactNode;
  /** No error: mostra o botão "Tentar de novo" (do provider), antes das ações de `children`. */
  onRetry?: (() => void) | undefined;
}

export type EmptyStateProps<C extends ElementType = "div"> = PolymorphicProps<C, EmptyStateOwnProps>;

/** Estado vazio ou de falha: ocupa o lugar do conteúdo (só daquela parte da tela), diz o que falta ou o que não carregou e oferece a ação. */
export function EmptyState<C extends ElementType = "div">(props: EmptyStateProps<C>) {
  const messages = useMessages();
  const { component, variant = "empty", icon, title, description, children, onRetry, className, style, classNames, styles, ...rest } = useComponentProps("EmptyState", {}, props);
  const erro = variant === "error";
  const simbolo = icon ?? (erro ? <Icon name="alert" /> : undefined);
  const titulo = title ?? (erro ? messages.loadFailed : undefined);
  const tentar = erro && onRetry && <Button variant="outline" size="sm" onClick={onRetry}>{messages.retry}</Button>;
  const getStyles = useStyles("EmptyState", classes, { className, style, classNames, styles });
  const Component: ElementType = component ?? "div";
  return (
    <Component {...(erro ? { role: "alert" } : {})} {...rest} data-variant={variant} {...getStyles("root")}>
      {simbolo !== undefined && <span {...getStyles("icon")}>{simbolo}</span>}
      {titulo !== undefined && <p {...getStyles("title")}>{titulo}</p>}
      {description !== undefined && <p {...getStyles("description")}>{description}</p>}
      {(tentar || children !== undefined) && (
        <div {...getStyles("actions")}>
          {tentar}
          {children}
        </div>
      )}
    </Component>
  );
}
