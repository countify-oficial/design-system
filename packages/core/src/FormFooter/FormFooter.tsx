import { useComponentProps, useMessages } from "@countify-oficial/provider";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./FormFooter.module.css";

export interface FormFooterProps extends StylesApiProps<"root" | "message" | "actions">, Omit<ComponentPropsWithRef<"div">, "className" | "style"> {
  /** À esquerda. Padrão: "Alterações não salvas" do provider. */
  message?: ReactNode;
  /** Os botões, à direita: Descartar e Salvar. */
  children?: ReactNode;
}

/** Barra de salvar, presa embaixo enquanto o formulário rola. É o último filho do formulário; mostre quando houver mudança. */
export function FormFooter(props: FormFooterProps) {
  const messages = useMessages();
  const { message, children, className, style, classNames, styles, ...rest } = useComponentProps("FormFooter", {}, props);
  const getStyles = useStyles("FormFooter", classes, { className, style, classNames, styles });
  return (
    <div {...rest} {...getStyles("root")}>
      <span role="status" {...getStyles("message")}>{message ?? messages.unsavedChanges}</span>
      <div {...getStyles("actions")}>{children}</div>
    </div>
  );
}
