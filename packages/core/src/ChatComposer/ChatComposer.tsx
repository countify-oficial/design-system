import { useControllableState } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { useLayoutEffect, useRef, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from "react";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { Icon } from "../Icon/Icon";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./ChatComposer.module.css";

export interface ChatComposerProps
  extends StylesApiProps<"root" | "attachments" | "row" | "input" | "counter" | "send">,
    Omit<ComponentPropsWithRef<"textarea">, "className" | "style" | "value" | "defaultValue" | "onChange" | "onSubmit" | "children"> {
  /** Controlado: o texto. */
  value?: string | undefined;
  /** Não controlado: o texto inicial. Depois de enviar, a caixa se limpa sozinha. */
  defaultValue?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  /** Enviar (botão ou Enter). Recebe o texto como foi digitado. */
  onSubmit: (value: string) => void;
  /** Mostra o botão de anexar (clipe) e é chamado ao tocar nele. */
  onAttach?: (() => void) | undefined;
  /** Botão de anexar próprio (um FileButton com ActionIcon), no lugar do padrão. */
  attach?: ReactNode;
  /** Acima do texto: os anexos escolhidos (Attachment). */
  attachments?: ReactNode;
  /** A resposta está chegando: não envia; com onStop, o enviar vira "Parar". */
  loading?: boolean | undefined;
  /** Para a resposta (com loading). */
  onStop?: (() => void) | undefined;
  /** Linhas até começar a rolar. Padrão: 6. */
  maxRows?: number | undefined;
  /** Mostra "12/500" ao lado do enviar (precisa de maxLength). */
  withCounter?: boolean | undefined;
}

/** A caixa de perguntar ao assistente: Enter envia, Shift+Enter quebra a linha. Cresce com o texto até maxRows e depois rola. */
export function ChatComposer(props: ChatComposerProps) {
  const messages = useMessages();
  const {
    value, defaultValue = "", onChange, onSubmit, onAttach, attach, attachments, loading, onStop, maxRows = 6, withCounter,
    placeholder = messages.chatPlaceholder, disabled, maxLength, onKeyDown, className, style, classNames, styles, ...rest
  } = useComponentProps("ChatComposer", {}, props);
  const getStyles = useStyles("ChatComposer", classes, { className, style, classNames, styles });
  const [texto, setTexto, controlado] = useControllableState({ value, defaultValue, onChange });
  const linha = useRef<HTMLDivElement>(null);
  const parar = loading && onStop !== undefined;

  // reserva do field-sizing (Safari antigo): mede o texto e dá a altura; o max-height do CSS limita e o resto rola
  useLayoutEffect(() => {
    const caixa = linha.current?.querySelector("textarea");
    if (!caixa || (typeof CSS !== "undefined" && CSS.supports("field-sizing", "content"))) return;
    const { paddingTop, paddingBottom } = getComputedStyle(caixa);
    caixa.style.height = "auto";
    caixa.style.height = `${caixa.scrollHeight - parseFloat(paddingTop || "0") - parseFloat(paddingBottom || "0")}px`;
  }, [texto]);
  const pode = !disabled && !loading && texto.trim() !== "";

  const enviar = () => {
    if (!pode) return;
    onSubmit(texto);
    if (!controlado) setTexto("");
  };

  const teclas = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);
    // durante a composição (acento, japonês), o Enter confirma o texto, não envia; o Safari avisa só pelo 229
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- o Safari termina a composição antes do keydown: só o keyCode 229 diz
    if (e.defaultPrevented || e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    enviar();
  };

  return (
    <div data-disabled={disabled || undefined} {...getStyles("root")}>
      {attachments !== undefined && <div {...getStyles("attachments")}>{attachments}</div>}
      <div ref={linha} {...getStyles("row")}>
        {attach ?? (onAttach && <ActionIcon aria-label={messages.attach} color="text2" disabled={disabled} onClick={onAttach}><Icon name="paperclip" size="sm" /></ActionIcon>)}
        <textarea
          rows={1}
          aria-label={placeholder}
          {...rest}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          value={texto}
          onChange={(e) => setTexto(e.currentTarget.value)}
          onKeyDown={teclas}
          {...getStyles("input", { "--composer-max-rows": maxRows })}
        />
        {withCounter && maxLength !== undefined && <span {...getStyles("counter")}>{`${texto.length}/${maxLength}`}</span>}
        {parar ? (
          <ActionIcon aria-label={messages.stop} color="onButton" onClick={onStop} {...getStyles("send")}><Icon name="player-stop" variant="filled" size="sm" /></ActionIcon>
        ) : (
          <ActionIcon aria-label={messages.send} color="onButton" disabled={!pode} onClick={enviar} {...getStyles("send")}><Icon name="arrow-up" size="sm" /></ActionIcon>
        )}
      </div>
    </div>
  );
}
