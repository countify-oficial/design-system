import { useDelay } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { useLayoutEffect, useRef, type ComponentPropsWithRef, type ReactNode } from "react";
import { ANUNCIO } from "../anuncio";
import { useStyles, type StylesApiProps } from "../styles";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import classes from "./Splash.module.css";

export interface SplashProps extends StylesApiProps<"root" | "mark" | "message">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children"> {
  /**
   * A marca do programa, em SVG (o logo fica no programa). As formas com `pathLength={1}` são desenhadas pelo traço; as
   * que também têm `fill` (diferente de "none") se preenchem e o traço some. Numa forma cheia, ponha `stroke` da mesma
   * cor do `fill`. `data-step="n"`: o passo em que a forma começa (cada passo, `duration.step`); sem ele, a ordem do SVG.
   * `data-spin` num grupo: depois do desenho, ele gira em volta do próprio centro enquanto a abertura estiver na tela.
   */
  children: ReactNode;
  /** O que o leitor de tela anuncia. Padrão: o texto "Carregando" do provider. */
  label?: string | undefined;
  /** Uma linha abaixo da marca, anunciada (ex.: o aviso de que está demorando, com o botão de tentar de novo). */
  message?: ReactNode;
  /** Espera (ms) antes de aparecer: abaixo de 1 s não se mostra carregando (use 1000). Enquanto espera, a tela fica vazia e o desenho não começa. Padrão: 0. */
  delay?: number | undefined;
}

/** A abertura de um programa: a marca no meio da tela, desenhada pelo traço, forma a forma, e preenchida. Com "reduzir movimento", aparece pronta. */
export function Splash(props: SplashProps) {
  const messages = useMessages();
  const { children, label = messages.loading, message, delay = 0, className, style, classNames, styles, ...rest } = useComponentProps("Splash", {}, props);
  const getStyles = useStyles("Splash", classes, { className, style, classNames, styles });
  const pronto = useDelay(delay);
  const anuncia = useDelay(Math.max(delay, ANUNCIO));
  const marca = useRef<HTMLDivElement>(null);
  // o passo de cada forma vai numa variável: o CSS ainda não lê número de atributo em todo navegador (attr() no Safari)
  useLayoutEffect(() => {
    const raiz = marca.current;
    if (!raiz) return;
    const formas = [...raiz.querySelectorAll<SVGElement>("[pathLength]")];
    const passos = formas.map((f, i) => Number(f.dataset.step ?? i));
    formas.forEach((f, i) => f.style.setProperty("--_i", String(passos[i])));
    raiz.style.setProperty("--_last", String(Math.max(0, ...passos)));
  });
  return (
    <div role="status" {...rest} data-waiting={!pronto || undefined} {...getStyles("root")}>
      {/* o texto entra quando a abertura aparece: o leitor de tela anuncia o que muda dentro da região viva */}
      <VisuallyHidden>{anuncia && label}</VisuallyHidden>
      <div ref={marca} aria-hidden {...getStyles("mark")}>
        {children}
      </div>
      {message !== undefined && <div {...getStyles("message")}>{message}</div>}
    </div>
  );
}
