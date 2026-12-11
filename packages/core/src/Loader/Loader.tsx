import { useDelay } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import type { ColorRole, Size } from "@countify-oficial/tokens";
import type { ComponentPropsWithRef } from "react";
import { colorVar, useStyles, type StylesApiProps } from "../styles";
import classes from "./Loader.module.css";

export interface LoaderProps extends StylesApiProps, Omit<ComponentPropsWithRef<"span">, "className" | "style" | "children" | "color"> {
  /** Tamanho, o mesmo dos ícones: xs 16, sm 18, md 22, lg 28, xl 32. Padrão: md. */
  size?: Size | undefined;
  /** Papel de cor do anel, ou currentColor para a cor do texto de fora; fora do accent, o anel fica translúcido e o arco cheio. Padrão: accent, com as cores do logo. */
  color?: ColorRole | "currentColor" | undefined;
  /** O que o leitor de tela anuncia. Padrão: o texto "Carregando" do provider. false: decorativo (dentro de um botão). */
  label?: string | false | undefined;
  /** Espera (ms) antes de aparecer: num carregamento de tela, abaixo de 1 s não se mostra carregando (use 1000). Enquanto espera, guarda o lugar sem aparecer. Padrão: 0. */
  delay?: number | undefined;
}

/** Girador: o círculo do logo, com o arco dando a volta. Para o carregamento de uma tela, a Countify usa Skeleton (blocos cinza), não girador. */
export function Loader(props: LoaderProps) {
  const messages = useMessages();
  const { size = "md", color = "accent", label = messages.loading, delay = 0, className, style, classNames, styles, ...rest } = useComponentProps("Loader", {}, props);
  const getStyles = useStyles("Loader", classes, { className, style, classNames, styles });
  const pronto = useDelay(delay);
  return (
    <span
      {...(label === false ? { "aria-hidden": true } : { role: "status", "aria-label": label })}
      {...rest}
      data-waiting={!pronto || undefined}
      {...getStyles("root", {
        "--loader-size": `var(--cf-icon-size-${size})`,
        "--loader-color": color === "currentColor" ? "currentColor" : colorVar(color),
        // accent é o azul do logo; o arco também, como no "o" do countify
        "--loader-ring": color === "accent" ? "currentColor" : undefined,
        "--loader-arc": color === "accent" ? "var(--cf-color-logo-arc)" : undefined,
      })}
    />
  );
}
