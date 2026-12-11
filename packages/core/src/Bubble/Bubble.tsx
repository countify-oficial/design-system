import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { use, type ComponentPropsWithRef, type ReactNode } from "react";
import { Anchor } from "../Anchor/Anchor";
import { MessageContext, type MessageSide } from "../Message/Message";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./Bubble.module.css";

export interface BubbleProps extends StylesApiProps<"root" | "bubble" | "time" | "error">, Omit<ComponentPropsWithRef<"div">, "className" | "style"> {
  /** start: o assistente (fundo da tela, à esquerda); end: a pessoa (cor do botão principal, à direita). Padrão: o da Message em volta, ou start. */
  side?: MessageSide | undefined;
  /** A hora, no canto de baixo da bolha ("14:32"). */
  time?: ReactNode;
  /** Não foi enviada: mostra "Não enviada" embaixo da bolha, com "Tentar de novo" se houver onRetry. */
  error?: boolean | undefined;
  /** Tenta enviar de novo (com error). */
  onRetry?: (() => void) | undefined;
  /** O texto, que pode ter negrito, links e listas. */
  children?: ReactNode;
}

/** O balão de uma mensagem da conversa. */
export function Bubble(props: BubbleProps) {
  const messages = useMessages();
  const msg = use(MessageContext);
  const { side = msg?.side ?? "start", time, error, onRetry, children, className, style, classNames, styles, ...rest } = useComponentProps("Bubble", {}, props);
  const getStyles = useStyles("Bubble", classes, { className, style, classNames, styles });
  return (
    <div data-side={side} data-grouped={msg?.grouped || undefined} data-error={error || undefined} {...rest} {...getStyles("root")}>
      <div {...getStyles("bubble")}>
        {children}
        {time !== undefined && <span {...getStyles("time")}>{time}</span>}
      </div>
      {error && (
        <div {...getStyles("error")}>
          {messages.notSent}
          {onRetry && <Anchor component="button" type="button" underline="hover" onClick={onRetry}>{messages.retry}</Anchor>}
        </div>
      )}
    </div>
  );
}
