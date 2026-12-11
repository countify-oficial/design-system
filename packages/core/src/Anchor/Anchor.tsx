import { useComponentProps } from "@countify-oficial/provider";
import type { ElementType } from "react";
import { cx } from "../styles";
import { Text, type TextProps } from "../Text/Text";
import classes from "./Anchor.module.css";

export type AnchorProps<C extends ElementType = "a"> = TextProps<C> & {
  /**
   * Sublinhado: sempre, no hover ou nunca. Padrão: always, como link em texto corrido (Primer: não depender só da cor).
   * Na navegação (menu, abas, caminho, botão com cara de link) use hover ou never; o Breadcrumbs já tira o sublinhado.
   */
  underline?: "hover" | "always" | "never" | undefined;
};

/** Link no texto, na cor de destaque e sublinhado. Aceita as props do Text; é um <a>, ou o componente de `component` (o Link do roteador). */
export function Anchor<C extends ElementType = "a">(props: AnchorProps<C>) {
  const { underline = "always", className, ...rest } = useComponentProps("Anchor", {}, props);
  const texto = { component: "a", color: "accent", inherit: true, ...rest, className: cx(classes["root"], className) } as TextProps<C>;
  return <Text data-underline={underline} {...texto} />;
}
