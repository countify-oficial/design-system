import { hasContent, useComponentProps, useMessages } from "@countify-oficial/provider";
import type { Placement } from "@floating-ui/react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import { Popover } from "../Popover/Popover";
import { useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import classes from "./HelpTip.module.css";

export interface HelpTipProps extends StylesApiProps<"root" | "content">, Omit<ComponentPropsWithRef<"button">, "className" | "style" | "children"> {
  /** Nome do botão e da explicação para o leitor de tela ("Ajuda: como é calculado o previsto"). */
  label: string;
  /** A explicação que o "i" mostra ao ser clicado. */
  children: ReactNode;
  /** Lado em que a explicação abre. Padrão: bottom-start. */
  position?: Placement | undefined;
}

/**
 * O "i" de informação: a explicação fica nele, fora da tela ("Pouco texto" do guia). Alvo redondo de 44 que não aumenta a
 * linha; o clique abre a explicação e Esc ou um clique fora fecham.
 */
export function HelpTip(props: HelpTipProps) {
  const { label, children, position = "bottom-start", className, style, classNames, styles, ...rest } = useComponentProps("HelpTip", {}, props);
  const getStyles = useStyles("HelpTip", classes, { className, style, classNames, styles });
  return (
    <Popover position={position}>
      <Popover.Target>
        <UnstyledButton aria-label={label} {...rest} {...getStyles("root")}>
          <Icon name="info" />
        </UnstyledButton>
      </Popover.Target>
      <Popover.Dropdown aria-label={label}>
        <div {...getStyles("content")}>{children}</div>
      </Popover.Dropdown>
    </Popover>
  );
}

/** Nome do "i" para o leitor de tela: o dado ou "Ajuda: <rótulo>", quando o rótulo é texto. */
export function useHelpLabel(helpLabel: string | undefined, label: ReactNode) {
  const messages = useMessages();
  return helpLabel ?? (typeof label === "string" ? `${messages.help}: ${label}` : messages.help);
}

/** O rótulo de um campo com o "i" ao lado, quando há explicação (uso interno: InputWrapper, Switch e Checkbox). */
export function LabelWithHelp({ children, help, helpLabel, label }: { children: ReactNode; help: ReactNode; helpLabel: string | undefined; label: ReactNode }) {
  const nome = useHelpLabel(helpLabel, label);
  if (!hasContent(help)) return children;
  return (
    <span className={classes["labelRow"]}>
      {children}
      <HelpTip label={nome}>{help}</HelpTip>
    </span>
  );
}
