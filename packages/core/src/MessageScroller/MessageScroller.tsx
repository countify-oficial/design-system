import { useReducedMotion } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { Icon } from "../Icon/Icon";
import { ScrollArea } from "../ScrollArea/ScrollArea";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./MessageScroller.module.css";

export interface MessageScrollerProps extends StylesApiProps<"root" | "viewport" | "list" | "latest">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children" | "ref"> {
  /** As mensagens, da mais antiga à mais nova, cada uma um filho direto (Message). */
  children?: ReactNode;
  /** Uma resposta está chegando: o leitor de tela espera ela terminar para ler (aria-busy). */
  busy?: boolean | undefined;
}

// px do fim que ainda contam como "no fim" (zoom e arredondamento deixam sobras de 1 ou 2)
const PERTO_DO_FIM = 8;

/**
 * A área que rola a conversa. Abre na mensagem mais nova; com a pessoa no fim, acompanha as novas e a resposta
 * chegando; se ela rolou para cima, não puxa e mostra "Ir para a mensagem mais nova". Mensagens antigas carregadas no
 * topo não mudam o que está na tela. A altura vem do style (height ou maxHeight), como no ScrollArea.
 */
export function MessageScroller(props: MessageScrollerProps) {
  const messages = useMessages();
  const reduzir = useReducedMotion();
  const { children, busy, className, style, classNames, styles, ...rest } = useComponentProps("MessageScroller", {}, props);
  const getStyles = useStyles("MessageScroller", classes, { className, style, classNames, styles });
  const area = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  // no fim? a primeira mensagem e a distância até o fim, para segurar a leitura quando entra mensagem em cima
  const pos = useRef({ noFim: true, primeira: null as Element | null, doFim: 0 });
  const [longe, setLonge] = useState(false);

  const ajustar = () => {
    const el = area.current;
    const primeira = lista.current?.firstElementChild ?? null;
    if (!el) return;
    if (pos.current.noFim) el.scrollTop = el.scrollHeight;
    else if (primeira !== pos.current.primeira && pos.current.primeira) el.scrollTop = el.scrollHeight - pos.current.doFim;
    pos.current.primeira = primeira;
    pos.current.doFim = el.scrollHeight - el.scrollTop;
  };

  // a cada desenho (mensagem nova, a resposta crescendo pelo pai) e a cada mudança de tamanho (imagem que carregou,
  // texto que cresceu dentro de um filho)
  useLayoutEffect(ajustar);
  useEffect(() => {
    if (!lista.current) return;
    const medir = new ResizeObserver(ajustar);
    medir.observe(lista.current);
    return () => medir.disconnect();
  }, []);

  const rolou = () => {
    const el = area.current;
    if (!el) return;
    const noFim = el.scrollHeight - el.scrollTop - el.clientHeight <= PERTO_DO_FIM;
    pos.current.noFim = noFim;
    pos.current.doFim = el.scrollHeight - el.scrollTop;
    setLonge(!noFim);
  };

  const irAoFim = () => {
    area.current?.scrollTo({ top: area.current.scrollHeight, behavior: reduzir ? "auto" : "smooth" });
    // o botão some: o foco vai para a conversa, não para o começo da página
    area.current?.focus({ preventScroll: true });
  };

  return (
    <div {...getStyles("root")}>
      <ScrollArea role="log" aria-live="polite" aria-busy={busy || undefined} {...rest} ref={area} onScrollPositionChange={rolou} {...getStyles("viewport")}>
        <div ref={lista} {...getStyles("list")}>{children}</div>
      </ScrollArea>
      {longe && (
        <ActionIcon variant="default" aria-label={messages.scrollToLatest} onClick={irAoFim} {...getStyles("latest")}>
          <Icon name="arrow-down" size="sm" />
        </ActionIcon>
      )}
    </div>
  );
}
