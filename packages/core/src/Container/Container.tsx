import { useComponentProps } from "@countify-oficial/provider";
import type { ElementType } from "react";
import type { PolymorphicProps } from "../polymorphic";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./Container.module.css";

export interface ContainerOwnProps extends StylesApiProps {
  /**
   * Largura máxima: sm 560 (bloco de campos), md 720 (ficha de uma coluna), lg 1120 (ficha com coluna lateral), xl 1320
   * (página inteira). Sem ela, a largura toda.
   */
  size?: "sm" | "md" | "lg" | "xl" | undefined;
  /** Com size: no meio do espaço (padrão) ou encostado no começo, alinhado ao que vem antes. */
  align?: "center" | "start" | undefined;
}

export type ContainerProps<C extends ElementType = "div"> = PolymorphicProps<C, ContainerOwnProps>;

/**
 * Margem lateral da página: 20 no celular, 32 a partir de 768; dentro do AppShell.Main, que já tem a margem, nenhuma.
 * Com `size`, uma largura máxima (aprovada em 03/12/2026 para as fichas e o Início).
 */
export function Container<C extends ElementType = "div">(props: ContainerProps<C>) {
  const { component, size, align = "center", className, style, classNames, styles, ...rest } = useComponentProps("Container", {}, props);
  const getStyles = useStyles("Container", classes, { className, style, classNames, styles });
  const Component: ElementType = component ?? "div";
  return <Component data-size={size} data-align={size && align} {...rest} {...getStyles("root", { "--container-size": size && `var(--cf-content-width-${size})` })} />;
}
