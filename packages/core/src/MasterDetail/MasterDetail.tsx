import { getOverflowAncestors, useMergeRefs } from "@floating-ui/react";
import { useMediaQuery, useScreenScale } from "@countify-oficial/hooks";
import { hasContent, useComponentProps } from "@countify-oficial/provider";
import { breakpoints } from "@countify-oficial/tokens";
import { useEffectEvent, useLayoutEffect, useRef, type ComponentPropsWithRef, type FocusEvent, type ReactNode, type RefObject } from "react";
import { useAlturaAteABase } from "../alturaAteABase";
import { PageHeader } from "../PageHeader/PageHeader";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./MasterDetail.module.css";

export interface MasterDetailProps extends StylesApiProps<"root" | "listHeader" | "list" | "listFooter" | "detailHeader" | "detail" | "footer">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "title"> {
  /**
   * page: a lista e o detalhe em cartões próprios, e a página rola. panel: os dois no mesmo cartão, da altura da janela, e
   * cada lado rola sozinho; para percorrer uma lista com o item ao lado, como num programa de e-mail. No panel, um de cada
   * vez quando a área (e não a janela) tem menos de 768. Padrão: page.
   */
  variant?: "page" | "panel" | undefined;
  /** A lista, com o próprio título. */
  list: ReactNode;
  /**
   * Acima da lista, na mesma linha do cabeçalho do item (a busca e um botão): a partir de 600, os dois cartões começam na
   * mesma altura, com ou sem item aberto. O primeiro filho estica; os outros ficam com a própria largura. No panel, fica
   * parado no alto da coluna da lista, e os filhos vêm um embaixo do outro.
   */
  listHeader?: ReactNode;
  /** Só no panel: parado embaixo da coluna da lista (os totais do que ela mostra). Na tela estreita, vem depois da última linha. */
  listFooter?: ReactNode;
  /** Há um item aberto. Na tela estreita, mostra o detalhe no lugar da lista. */
  opened: boolean;
  /** O voltar do detalhe, que só aparece na tela estreita. */
  onBack: () => void;
  /** Nome do voltar para o leitor de tela ("Lojas"). Padrão: "Voltar" do provider. */
  backLabel?: string | undefined;
  /** Título do item aberto. No panel, só aparece na tela estreita, ao lado do voltar: o detalhe largo tem o próprio. */
  title?: ReactNode;
  /** Ações do item aberto, à direita do título. */
  actions?: ReactNode;
  /** O detalhe; sem item aberto, o que aparece ao lado da lista (um EmptyState). */
  children?: ReactNode;
  /** Só no panel: a barra parada embaixo do detalhe, com o que se faz com o item. */
  footer?: ReactNode;
  /** Só no panel: qual item está no detalhe. Trocou, o detalhe volta ao começo. */
  detailKey?: string | undefined;
  /** Só no panel: o nome da área do detalhe para o leitor de tela ("Nota 1003"). */
  detailLabel?: string | undefined;
  /** Só no panel: avisa quando passa a caber um de cada vez (true) ou os dois lado a lado, para o app mudar o que oferece. */
  onNarrowChange?: ((narrow: boolean) => void) | undefined;
}

/** Abaixo disto o cartão não encolhe mais, e a página rola. */
const MENOR_PAINEL = 420;

/** O panel troca pela largura da área, que só o CSS sabe. */
const escondido = (el: HTMLElement | null) => el !== null && getComputedStyle(el).display === "none";

/** O alto do que se vê do elemento: o da janela ou, se uma área em volta o corta mais abaixo (o miolo do app, sob o cabeçalho), o dela. */
const altoVisivel = (el: HTMLElement) => Math.max(0, ...getOverflowAncestors(el, [], false).map((area) => (area instanceof Element ? area.getBoundingClientRect().top : 0)));

const linhas = (lista: HTMLElement | null) => [...(lista?.querySelectorAll("li") ?? [])];

/** O botão da linha que ocupou o lugar da que saiu; se ela era a última, o da última que restou. */
function vizinho(lista: HTMLElement | null, lugar: number) {
  if (lugar < 0) return null;
  const restantes = linhas(lista);
  return (restantes[lugar] ?? restantes.at(-1))?.querySelector<HTMLElement>("button, a") ?? null;
}

/** Numa tela só, quem tinha o foco some: ele vai para o detalhe e, ao voltar, para o item da lista. */
function useFocoDoDetalhe(opened: boolean, estreita: boolean) {
  const lista = useRef<HTMLDivElement>(null);
  const detalhe = useRef<HTMLDivElement>(null);
  const origem = useRef<HTMLElement>(null);
  const lugar = useRef(-1);
  const antes = useRef(opened);
  useLayoutEffect(() => {
    if (antes.current === opened) return;
    antes.current = opened;
    if (opened) {
      const foco = document.activeElement;
      // o Safari não dá o foco ao botão clicado: ele fica em quem envolve a lista, e quem abriu é o item aberto
      origem.current = foco instanceof HTMLElement && !foco.contains(lista.current) ? foco : (lista.current?.querySelector<HTMLElement>("[aria-current]") ?? null);
      lugar.current = linhas(lista.current).findIndex((li) => li.contains(origem.current));
    }
    if (!estreita && !escondido(opened ? lista.current : detalhe.current)) return;
    if (opened) {
      detalhe.current?.focus({ preventScroll: true });
      detalhe.current?.scrollIntoView({ block: "start" });
      return;
    }
    // quem abriu pode ter saído da lista (a nota respondida): então, o item aberto por último ou quem ficou no lugar dele
    const volta = origem.current?.isConnected ? origem.current : (lista.current?.querySelector<HTMLElement>("[aria-current]") ?? vizinho(lista.current, lugar.current));
    volta?.focus();
  }, [opened, estreita]);
  return { lista, detalhe };
}

/** A mesma largura do CSS do painel; medida antes de desenhar, para a lista não piscar. */
function useAvisoDeEstreito(raiz: RefObject<HTMLDivElement | null>, avisar: ((narrow: boolean) => void) | undefined) {
  const aoMudar = useEffectEvent((narrow: boolean) => avisar?.(narrow));
  const ligado = avisar !== undefined;
  const escala = useScreenScale();
  // fora do efeito, que recomeça quando a área escondida (outra aba do app) aparece
  const antes = useRef(false);
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!ligado || !el) return;
    const medir = () => {
      // 0: escondido (outra aba do app), e não estreito
      if (el.clientWidth === 0) return;
      const agora = el.clientWidth < breakpoints.sm * escala;
      if (agora !== antes.current) aoMudar((antes.current = agora));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [raiz, ligado, escala]);
}

/** Quem estava com o foco no detalhe continua nele quando o item troca (o botão que respondeu saiu da tela): senão, o teclado voltaria ao começo da página. O item novo aparece pelo começo. */
function useFocoNaTroca(detailKey: string | undefined, lista: RefObject<HTMLDivElement | null>, detalhe: RefObject<HTMLDivElement | null>) {
  const area = useRef<HTMLDivElement>(null);
  const dentro = useRef(false);
  const antes = useRef(detailKey);
  useLayoutEffect(() => {
    if (antes.current === detailKey) return;
    antes.current = detailKey;
    if (dentro.current && !document.activeElement?.closest("[data-detail]")) area.current?.focus({ preventScroll: true });
    // ao lado da lista, só se o começo ficou escondido no alto (o celular deitado, mais baixo que o painel)
    const el = detalhe.current;
    if (el && (escondido(lista.current) || el.getBoundingClientRect().top < altoVisivel(el))) el.scrollIntoView({ block: "start" });
  }, [detailKey, lista, detalhe]);
  return {
    area,
    noDetalhe: {
      onFocus: () => (dentro.current = true),
      // sem relatedTarget, o foco não foi a lugar nenhum: o elemento sumiu
      onBlur: (e: FocusEvent<HTMLDivElement>) => {
        if (e.relatedTarget instanceof Node && !e.currentTarget.contains(e.relatedTarget)) dentro.current = false;
      },
    },
  };
}

/** Lista e detalhe lado a lado; na tela estreita, a lista e depois o detalhe, com voltar. Os dois ficam montados: dobrar o aparelho não perde o que se digitou. */
export function MasterDetail(props: MasterDetailProps) {
  const { variant = "page", list, listHeader, listFooter, opened, onBack, backLabel, title, actions, children, footer, detailKey, detailLabel, onNarrowChange, ref, className, style, classNames, styles, ...rest } = useComponentProps("MasterDetail", {}, props);
  const getStyles = useStyles("MasterDetail", classes, { className, style, classNames, styles });
  const estreita = useMediaQuery(`(max-width: ${breakpoints.xs - 1}px)`);
  const { lista, detalhe } = useFocoDoDetalhe(opened, estreita);
  const { area, noDetalhe } = useFocoNaTroca(detailKey, lista, detalhe);
  const raiz = useRef<HTMLDivElement>(null);
  const painel = variant === "panel";
  const altura = useAlturaAteABase(raiz, painel, MENOR_PAINEL);
  useAvisoDeEstreito(raiz, painel ? onNarrowChange : undefined);
  const juntas = useMergeRefs([raiz, ref]);
  const cabecalho = opened && title !== undefined && (
    <PageHeader order={2} title={title} backLabel={backLabel} onBack={painel || estreita ? onBack : undefined}>
      {actions}
    </PageHeader>
  );
  const comCabecalho = hasContent(listHeader);
  const estado = { "data-variant": variant, "data-opened": opened || undefined };
  if (painel)
    return (
      <div {...rest} ref={juntas} {...estado} {...getStyles("root", altura === null ? {} : { "--panel-height": `${altura}px` })}>
        <div className={classes["sides"]}>
          <div ref={lista} {...getStyles("list")}>
            {comCabecalho && <div {...getStyles("listHeader")}>{listHeader}</div>}
            <div className={classes["scroll"]}>{list}</div>
            {hasContent(listFooter) && <div {...getStyles("listFooter")}>{listFooter}</div>}
          </div>
          <div ref={detalhe} tabIndex={-1} data-detail="" {...noDetalhe} {...getStyles("detail")}>
            <div {...getStyles("detailHeader")}>{cabecalho}</div>
            {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a área que rola precisa do foco para rolar pelo teclado */}
            <div key={detailKey} ref={area} role="region" aria-label={detailLabel} tabIndex={0} className={classes["scroll"]}>
              {children}
            </div>
            {hasContent(footer) && <div {...getStyles("footer")}>{footer}</div>}
          </div>
        </div>
      </div>
    );
  return (
    <div {...rest} ref={juntas} {...estado} data-with-list-header={comCabecalho || undefined} {...getStyles("root")}>
      {comCabecalho && <div {...getStyles("listHeader")}>{listHeader}</div>}
      <div ref={lista} {...getStyles("list")}>{list}</div>
      <div ref={detalhe} tabIndex={-1} {...getStyles("detail")}>
        {/* com listHeader, o cabeçalho do item tem a linha dele, ao lado do listHeader (vazia sem item aberto) */}
        {comCabecalho ? <div {...getStyles("detailHeader")}>{cabecalho}</div> : cabecalho}
        {comCabecalho ? <div>{children}</div> : children}
      </div>
    </div>
  );
}
