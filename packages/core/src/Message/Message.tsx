import { useComponentProps } from "@countify-oficial/provider";
import { createContext, type ComponentPropsWithRef, type ReactNode } from "react";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./Message.module.css";

/** start: quem responde (o assistente), à esquerda; end: a pessoa, à direita. */
export type MessageSide = "start" | "end";

/** O lado da Message em volta (o Bubble usa quando não recebe `side`) e se ela continua a de cima (a bolha sem ponta). */
export const MessageContext = createContext<{ side: MessageSide; grouped: boolean } | undefined>(undefined);

export interface MessageProps extends StylesApiProps<"root" | "avatar" | "body" | "header" | "content" | "footer">, Omit<ComponentPropsWithRef<"article">, "className" | "style"> {
  /** Quem falou ("Assistente", "Ana Lima"): o nome da mensagem para o leitor de tela, junto com a hora. */
  author: string;
  /** A hora, em texto ("14:32"): entra no nome para o leitor de tela. Para mostrar, use a hora do Bubble ou o footer. */
  time?: string | undefined;
  /** Lado: start (assistente, à esquerda) ou end (a pessoa, à direita). Os Bubbles de dentro seguem. Padrão: start. */
  side?: MessageSide | undefined;
  /** Avatar de quem falou (um Avatar size="sm"). */
  avatar?: ReactNode;
  /** Acima do conteúdo: o nome, ou o nome e o papel. Nada por padrão. */
  header?: ReactNode;
  /** Abaixo do conteúdo: a hora, "Visto". */
  footer?: ReactNode;
  /** Continua a mensagem anterior do mesmo autor: sem avatar (o espaço fica), sem header e a bolha sem a ponta, mais perto da de cima. */
  grouped?: boolean | undefined;
  /** O conteúdo: Bubble, Trace, anexos. */
  children?: ReactNode;
}

/** A linha de uma mensagem da conversa: avatar, cabeçalho, conteúdo e rodapé. É um article com quem falou e a hora. */
export function Message(props: MessageProps) {
  const { author, time, side = "start", avatar, header, footer, grouped, children, className, style, classNames, styles, ...rest } =
    useComponentProps("Message", {}, props);
  const getStyles = useStyles("Message", classes, { className, style, classNames, styles });
  return (
    <article aria-label={time ? `${author}, ${time}` : author} data-side={side} data-grouped={grouped || undefined} {...rest} {...getStyles("root")}>
      {/* agrupada, o avatar fica invisível: guarda a largura, qualquer que seja o tamanho */}
      {avatar !== undefined && <div aria-hidden={grouped || undefined} {...getStyles("avatar")}>{avatar}</div>}
      <div {...getStyles("body")}>
        {!grouped && header !== undefined && <div {...getStyles("header")}>{header}</div>}
        <div {...getStyles("content")}>
          <MessageContext value={{ side, grouped: grouped ?? false }}>{children}</MessageContext>
        </div>
        {footer !== undefined && <div {...getStyles("footer")}>{footer}</div>}
      </div>
    </article>
  );
}
