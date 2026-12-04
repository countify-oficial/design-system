import { useControllableState } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { Children, isValidElement, useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type DragEvent, type KeyboardEvent, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { cx, useStyles, type StylesApiProps } from "../styles";
import classes from "./SplitView.module.css";

export type SplitSide = "start" | "end";

export type SplitViewPaneProps = Omit<ComponentPropsWithRef<"div">, "className" | "slot"> & {
  className?: string | undefined;
  /** Onde o painel aparece. Sem lado, fica montado e escondido (guarda o que tem). */
  side?: SplitSide | undefined;
  /** O painel em foco, com as duas telas à vista (data-focused; sem desenho próprio). */
  focused?: boolean | undefined;
  /** A pessoa clicou ou entrou com o Tab no painel. */
  onActivate?: (() => void) | undefined;
  /** Zoom só deste painel (1 = 100%), como o zoom do navegador numa janela. */
  zoom?: number | undefined;
};

/** Um painel; a SplitView dá o lugar. */
export function SplitViewPane(_props: SplitViewPaneProps): null {
  return null;
}

export interface SplitViewProps extends StylesApiProps<"root" | "pane" | "handle" | "dropZone">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "onDrop"> {
  /** Largura do lado de começo, em % (controlado). */
  size?: number | undefined;
  defaultSize?: number | undefined;
  onSizeChange?: ((size: number) => void) | undefined;
  /** Largura mínima de cada lado, em %. Padrão: 25. */
  minSize?: number | undefined;
  /** O tipo arrastado que se encaixa numa metade (PAGE_TAB_DRAG_TYPE, das abas do PageTabs). Sem ele, nada se encaixa. */
  dropType?: string | undefined;
  /** Soltou na metade: o lado e o que veio no arrasto. */
  onDrop?: ((side: SplitSide, data: string) => void) | undefined;
  /** Como ficaria a divisão (a aba parada sobre outra, antes de soltar): o que mostrar em cada metade. */
  preview?: Record<SplitSide, ReactNode> | undefined;
}

/**
 * Uma tela, ou duas lado a lado com a alça entre elas. Todos os painéis ficam no mesmo lugar da árvore, então trocar o
 * lado não desmonta nada. Arrastando o `dropType`, cada metade vira um alvo, como encaixar janelas no Windows.
 */
function SplitViewRoot(props: SplitViewProps) {
  const messages = useMessages();
  const { size, defaultSize = 50, onSizeChange, minSize = 25, dropType, onDrop, preview, children, className, style, classNames, styles, ...rest } = useComponentProps(
    "SplitView",
    {},
    props,
  );
  const getStyles = useStyles("SplitView", classes, { className, style, classNames, styles });
  const paineis = Children.toArray(children).filter((f): f is ReactElement<SplitViewPaneProps> => isValidElement(f) && f.type === SplitViewPane);
  const dividida = paineis.some((p) => p.props.side === "start") && paineis.some((p) => p.props.side === "end");
  const [largura, setLargura] = useControllableState<number>({ value: size, defaultValue: defaultSize, onChange: onSizeChange });
  const [arrastando, setArrastando] = useState<{ inicio: number; base: number; total: number } | null>(null);
  const limitar = (v: number) => Math.max(minSize, Math.min(100 - minSize, v));
  // alvo do encaixe: null = nada sendo arrastado; "" = arrastando, fora das metades
  const [alvo, setAlvo] = useState<SplitSide | "" | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  // onde as metades aparecem: o começo da área à vista (sem rolar, onde ela começa; rolando, abaixo do cabeçalho fixo)
  const [caixa, setCaixa] = useState<{ top: number; left: number; width: number; bottom: number } | null>(null);
  const mostra = !!preview || alvo !== null;
  // dividida, a área tem a altura da janela (do começo dela até a base) e cada tela rola sozinha, onde o mouse estiver
  const [altura, setAltura] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!dividida || !el) {
      setAltura(null);
      return;
    }
    // até a base da janela, menos o recuo de baixo do pai (a margem da página); não depende do tamanho das telas
    const abaixo = el.parentElement ? parseFloat(getComputedStyle(el.parentElement).paddingBottom) || 0 : 0;
    const medir = () => setAltura(Math.max(200, window.innerHeight - (el.getBoundingClientRect().top + window.scrollY) - abaixo));
    medir();
    window.addEventListener("resize", medir);
    // o que vem acima muda de altura (a barra de rolagem das abas, um aviso): a página cresce ou o vizinho de cima muda
    // shortcut: só vê os vizinhos de cima que já existiam ao dividir; um aviso novo que some depois só conta no resize
    const ro = new ResizeObserver(medir);
    ro.observe(document.documentElement);
    for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
      for (let v = a.previousElementSibling; v; v = v.previousElementSibling) ro.observe(v);
    }
    return () => {
      window.removeEventListener("resize", medir);
      ro.disconnect();
    };
  }, [dividida]);
  useLayoutEffect(() => {
    const el = raiz.current;
    const r = el?.getBoundingClientRect();
    // embaixo, o mesmo espaço que a área tem em cima (o recuo do pai)
    const bottom = el?.parentElement ? parseFloat(getComputedStyle(el.parentElement).paddingTop) || 0 : 0;
    setCaixa(mostra && r ? { top: Math.min(r.top + window.scrollY, window.innerHeight), left: r.left, width: r.width, bottom } : null);
  }, [mostra]);
  useEffect(() => {
    if (alvo === null) return;
    // o arrasto acabou em qualquer lugar (Esc, solto fora): as metades somem
    const fim = () => setAlvo(null);
    document.addEventListener("dragend", fim);
    document.addEventListener("drop", fim);
    return () => {
      document.removeEventListener("dragend", fim);
      document.removeEventListener("drop", fim);
    };
  }, [alvo]);
  const aceita = (e: DragEvent) => !!dropType && !!onDrop && e.dataTransfer.types.includes(dropType);
  const ladoDe = (e: DragEvent<HTMLDivElement>): SplitSide => {
    const caixa = e.currentTarget.getBoundingClientRect();
    return e.clientX < caixa.left + caixa.width / 2 ? "start" : "end";
  };
  const teclar = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    setLargura(limitar(largura + delta));
  };
  const painel = getStyles("pane");
  return (
    <div
      ref={raiz}
      data-split={dividida || undefined}
      {...rest}
      onDragEnter={(e) => {
        rest.onDragEnter?.(e);
        if (aceita(e)) setAlvo((a) => a ?? "");
      }}
      onDragOver={(e) => {
        rest.onDragOver?.(e);
        if (!aceita(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const lado = ladoDe(e);
        if (alvo !== lado) setAlvo(lado);
      }}
      onDragLeave={(e) => {
        rest.onDragLeave?.(e);
        if (!raiz.current?.contains(e.relatedTarget as Node | null)) setAlvo(null);
      }}
      onDrop={(e) => {
        if (!aceita(e) || !dropType) return;
        e.preventDefault();
        const lado = ladoDe(e);
        setAlvo(null);
        onDrop?.(lado, e.dataTransfer.getData(dropType));
      }}
      {...getStyles("root", { "--split-size": `${largura}%`, ...(altura !== null && { "--split-height": `${altura}px` }) })}
    >
      {paineis.map((p, i) => {
        const { side, focused, onActivate, zoom, className: cls, onPointerDownCapture, onFocusCapture, ...prp } = p.props;
        return (
          <div
            key={p.key ?? i}
            {...prp}
            hidden={!side}
            data-side={side}
            data-focused={(dividida && focused) || undefined}
            onPointerDownCapture={(e) => {
              onPointerDownCapture?.(e);
              if (dividida && !focused) onActivate?.();
            }}
            onFocusCapture={(e) => {
              onFocusCapture?.(e);
              if (dividida && !focused) onActivate?.();
            }}
            className={cx(painel.className, cls)}
            style={{ ...painel.style, ...(zoom !== undefined && zoom !== 1 && { zoom }), ...prp.style }}
          />
        );
      })}
      {dividida && (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- separator focável é um widget (padrão "window splitter" do WAI-ARIA)
        <div
          role="separator"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- idem: a alça entra no Tab para mudar a largura pelas setas
          tabIndex={0}
          aria-label={messages.resizePanels}
          aria-orientation="vertical"
          aria-valuenow={Math.round(largura)}
          aria-valuemin={minSize}
          aria-valuemax={100 - minSize}
          data-dragging={arrastando ? true : undefined}
          onKeyDown={teclar}
          onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
            if (!raiz.current) return;
            // arrastar a alça não seleciona o texto das telas
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setArrastando({ inicio: e.clientX, base: largura, total: raiz.current.clientWidth });
          }}
          onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
            if (!arrastando || arrastando.total <= 0) return;
            setLargura(limitar(arrastando.base + ((e.clientX - arrastando.inicio) / arrastando.total) * 100));
          }}
          onPointerUp={() => setArrastando(null)}
          onPointerCancel={() => setArrastando(null)}
          {...getStyles("handle")}
        />
      )}
      {caixa && (preview || alvo !== null) && (
        <div data-preview={preview ? true : undefined} className={classes["zones"]} style={{ top: caixa.top, left: caixa.left, width: caixa.width, paddingBottom: caixa.bottom }}>
          {(["start", "end"] as const).map((lado) => (
            <div key={lado} aria-hidden data-side={lado} data-over={preview || alvo === lado || undefined} {...getStyles("dropZone")}>
              {preview?.[lado]}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** SplitView com um SplitView.Pane por tela aberta. */
export const SplitView = Object.assign(SplitViewRoot, { Pane: SplitViewPane });
