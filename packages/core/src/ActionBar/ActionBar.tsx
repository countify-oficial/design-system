import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { useMergeRefs } from "@floating-ui/react";
import { Children, cloneElement, Fragment, isValidElement, useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { Button, type ButtonProps } from "../Button/Button";
import { Icon } from "../Icon/Icon";
import { Loader } from "../Loader/Loader";
import { Menu } from "../Menu/Menu";
import { Portal } from "../Portal/Portal";
import { useStyles, type StylesApiProps } from "../styles";
import { Transition } from "../Transition/Transition";
import classes from "./ActionBar.module.css";
import { MARCA, quantasCabem } from "./quantasCabem";

export interface ActionBarProps extends StylesApiProps, Omit<ComponentPropsWithRef<"div">, "className" | "style"> {
  /** Mostra a barra (quando há itens escolhidos, por exemplo). */
  opened: boolean;
  /** Nome da barra para o leitor de tela ("Ações das lojas escolhidas"). */
  "aria-label": string;
  /**
   * O texto e as ações. Os `Button` que não cabem na largura vão, do último para o primeiro, para o ⋯ no fim da barra. Precisam
   * ser filhos diretos ou de um fragmento: o que vem dentro de outro componente fica sempre à vista.
   */
  children?: ReactNode;
}

type Acao = ReactElement<ButtonProps>;
/** Um botão que é link (`component`) não vira item de menu; o que a tela escondeu não conta. */
const ehAcao = (f: ReactNode): f is Acao => isValidElement<ButtonProps>(f) && f.type === Button && f.props.component === undefined && !f.props.hidden;

/** Os filhos sem os fragmentos; cada um guarda a chave do seu lugar. */
const soltar = (filhos: ReactNode, antes = ""): ReactNode[] =>
  Children.toArray(filhos).flatMap((f) => {
    if (!isValidElement<{ children?: ReactNode }>(f)) return [f];
    const key = antes + (f.key ?? "");
    return f.type === Fragment ? soltar(f.props.children, key) : [cloneElement(f, { key })];
  });

/** O que não vai para o item do menu: a cara do botão, e o ref e o id, que continuam do botão. */
const SO_DO_BOTAO = { ref: undefined, id: undefined, variant: undefined, size: undefined, radius: undefined, fullWidth: undefined, className: undefined, style: undefined, classNames: undefined, styles: undefined };

/** A ação como item do ⋯. */
function Item({ acao, focar }: { acao: Acao; focar: () => void }) {
  const { color, loading, disabled, leftSection, onClick, ...resto } = acao.props;
  return (
    <Menu.Item
      {...resto}
      {...SO_DO_BOTAO}
      color={color === "accent" ? undefined : color}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      leftSection={loading ? <Loader size="sm" color="currentColor" label={false} /> : leftSection}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        // antes da ação: a janela que ela abre guarda para onde devolver o foco, e o item vai sumir
        focar();
        onClick?.(e);
      }}
    />
  );
}

function Barra({ opened, children, style, ref, ...rest }: ComponentPropsWithRef<"div"> & { opened: boolean }) {
  const messages = useMessages();
  const barra = useRef<HTMLDivElement>(null);
  const mais = useRef<HTMLButtonElement>(null);
  const [cabem, setCabem] = useState(Infinity);
  const [aberto, setAberto] = useState(false);
  const itens = soltar(children);
  const acoes = itens.filter(ehAcao);
  const dobradas = acoes.slice(cabem);
  const temMais = dobradas.length > 0;
  // o ⋯ saiu com o menu aberto: fecha de vez, e não reabre sozinho quando a barra encolher
  if (aberto && !temMais) setAberto(false);
  const ocupada = dobradas.some((a) => a.props.loading);

  const focarAUltima = () => [...(barra.current?.querySelectorAll<HTMLElement>(`:scope > [${MARCA}="action"]:not(:disabled)`) ?? [])].at(-1)?.focus();

  // e o foco que estava no menu vai à última ação, porque o ⋯ não está mais ali para recebê-lo
  const estavaAberto = useRef(false);
  useLayoutEffect(() => {
    if (estavaAberto.current && !temMais) focarAUltima();
    estavaAberto.current = aberto;
  }, [aberto, temMais]);

  // quem tinha o foco na hora da medida: o Chrome o tira de quem se esconde antes de qualquer efeito
  const comFoco = useRef<Element>(null);
  const medir = useCallback(() => {
    const el = barra.current;
    if (!el) return;
    comFoco.current = el.contains(document.activeElement) ? document.activeElement : null;
    setCabem(quantasCabem(el));
  }, []);

  // o botão com o foco foi para o ⋯, ou o ⋯ saiu
  useLayoutEffect(() => {
    if (!comFoco.current?.closest("[hidden]")) return;
    if (comFoco.current === mais.current) focarAUltima();
    else mais.current?.focus();
  }, [cabem]);

  // saindo, a barra fica como estava: sem a contagem caberia mais, e os botões pulariam
  useLayoutEffect(() => {
    if (opened) medir();
  }, [opened, children, style, medir]);
  useEffect(() => {
    if (!opened || !barra.current) return;
    // a letra que chega e a escala da tela mudam a barra; a janela mais larga, não
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir);
    observador?.observe(barra.current);
    window.addEventListener("resize", medir);
    return () => {
      observador?.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [opened, medir]);

  return (
    <div role="toolbar" {...rest} style={style} ref={useMergeRefs([barra, ref])}>
      {itens.map((f) => (ehAcao(f) ? cloneElement(f, { [MARCA]: "action", hidden: dobradas.includes(f) } as object) : f))}
      {/* o menu aberto põe marcas dele ao lado do botão: aqui dentro, elas não contam como mais um vão da barra */}
      <span className={classes["more"]} hidden={!temMais} {...{ [MARCA]: "more" }}>
        <Menu position="top-end" opened={aberto} onChange={setAberto}>
          <Menu.Target>
            <Button ref={mais} variant="subtle" aria-label={messages.moreActions} aria-busy={ocupada || undefined}>
              {ocupada ? <Loader size="sm" color="currentColor" label={false} /> : <Icon name="dots" />}
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            {dobradas.map((a) => <Item key={a.key} acao={a} focar={() => mais.current?.focus()} />)}
          </Menu.Dropdown>
        </Menu>
      </span>
    </div>
  );
}

/** Barra de ações que sobe do pé da tela quando há itens escolhidos ("3 lojas · Mover · Excluir"). O que não cabe vai para o ⋯. */
export function ActionBar(props: ActionBarProps) {
  const { opened, className, style, classNames, styles, ...rest } = useComponentProps("ActionBar", {}, props);
  const getStyles = useStyles("ActionBar", classes, { className, style, classNames, styles });
  return (
    <Portal>
      <Transition mounted={opened} transition="slide-up" duration="base">
        {(s) => <Barra opened={opened} {...rest} {...getStyles("root")} style={{ ...getStyles("root").style, ...s }} />}
      </Transition>
    </Portal>
  );
}
