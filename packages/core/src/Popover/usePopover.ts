import { useControllableState, useReducedMotion, useScreenScale } from "@countify-oficial/hooks";
import { autoUpdate, flip, offset, shift, size, useFloating, useTransitionStyles, type Placement, type UseFloatingReturn } from "@floating-ui/react";
import { useEffect, useRef, type CSSProperties } from "react";
import { duration, resolveSpacing, type Spacing } from "@countify-oficial/tokens";
import { sizeValue } from "../styles";

export interface FloatingOptions {
  opened?: boolean | undefined;
  defaultOpened?: boolean | undefined;
  onChange?: ((opened: boolean) => void) | undefined;
  /** Lado do alvo (bottom, bottom-start, top, right-end…). Padrão: bottom. */
  position?: Placement | undefined;
  /** Distância do alvo. Padrão: sm (8). */
  offset?: Spacing | undefined;
  /** "target" iguala a largura do alvo; ou um número (px) ou valor CSS ("20rem"). Padrão: a do conteúdo. */
  width?: number | string | undefined;
  /** Fecha sozinho pouco depois de o cursor sair do alvo e do conteúdo (o teclado segue fechando com Esc). Padrão: false. */
  closeOnMouseLeave?: boolean | undefined;
}

/** A folga para o cursor atravessar do alvo ao conteúdo sem fechar (ms). */
const FOLGA_DO_CURSOR = 300;

type Cursor = { onMouseEnter?: unknown; onMouseLeave?: unknown };

export interface PopoverBase extends UseFloatingReturn {
  aberto: boolean;
  setAberto: (aberto: boolean) => void;
  animacao: { isMounted: boolean; styles: CSSProperties };
  larguraFixa: CSSProperties;
  /** Põe no alvo e no conteúdo os ouvintes do closeOnMouseLeave (desligado, devolve as props como vieram). */
  comCursor: <P extends object>(props: P) => P;
}

/** Posição (Floating UI), estado aberto e animação com as durações dos tokens. */
// nodeId: o nó na árvore do Floating UI (Menu e Menu.Sub), para o submenu não fechar o menu de fora.
// fallbackPlacements: os lados que o flip tenta depois do pedido (o Menu.Sub: na tela estreita, embaixo do item)
export function usePopoverBase({ opened, defaultOpened, onChange, position = "bottom", offset: distancia = "sm", width, closeOnMouseLeave, nodeId, fallbackPlacements }: FloatingOptions & { nodeId?: string | undefined; fallbackPlacements?: Placement[] | undefined }): PopoverBase {
  const [aberto, setAberto] = useControllableState({ value: opened, defaultValue: defaultOpened ?? false, onChange });
  const escala = useScreenScale();
  const flutuante = useFloating({
    nodeId,
    open: aberto,
    onOpenChange: setAberto,
    placement: position,
    // A posição vai em left/top: o transform é da animação de abrir (scale), que o sobrescrevia e deixava a lista em 0,0.
    transform: false,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(resolveSpacing(distancia) * escala),
      // "alignment": só passa para o outro eixo (embaixo/em cima) quando nenhum lado do eixo pedido cabe
      flip(fallbackPlacements && { fallbackPlacements, crossAxis: "alignment" }),
      shift({ padding: resolveSpacing("sm") * escala }),
      size({
        padding: resolveSpacing("sm") * escala,
        apply({ rects, elements, availableHeight }) {
          if (width === "target") elements.floating.style.width = `${rects.reference.width}px`;
          // a altura que cabe na tela daquele lado: o Menu usa como max-height e rola por dentro
          elements.floating.style.setProperty("--popover-available-height", `${Math.floor(availableHeight)}px`);
        },
      }),
    ],
  });
  const reduzir = useReducedMotion();
  const animacao = useTransitionStyles(flutuante.context, {
    duration: reduzir ? 0 : duration.fast,
    initial: { opacity: 0, transform: "scale(0.98)" },
  });
  const larguraFixa: CSSProperties = width !== undefined && width !== "target" ? { width: sizeValue(width) } : {};
  const espera = useRef<number>(undefined);
  const ficar = () => window.clearTimeout(espera.current);
  useEffect(() => () => window.clearTimeout(espera.current), []);
  const chamar = (f: unknown, e: unknown) => typeof f === "function" && (f as (e: unknown) => void)(e);
  const comCursor = <P extends object>(props: P): P =>
    closeOnMouseLeave
      ? {
          ...props,
          onMouseEnter: (e: unknown) => {
            chamar((props as Cursor).onMouseEnter, e);
            ficar();
          },
          onMouseLeave: (e: unknown) => {
            chamar((props as Cursor).onMouseLeave, e);
            ficar();
            espera.current = window.setTimeout(() => setAberto(false), FOLGA_DO_CURSOR);
          },
        }
      : props;
  return { aberto, setAberto, ...flutuante, animacao, larguraFixa, comCursor };
}
