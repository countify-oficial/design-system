import { useScreenScale } from "@countify-oficial/hooks";
import { useLayoutEffect, useState, type RefObject } from "react";

/** O zoom de CSS que vale em `el` (o de cada painel do SplitView). Em navegador antigo, nenhum. */
export const zoomDe = (el: Element): number => (el as { currentCSSZoom?: number }).currentCSSZoom ?? 1;

/** Onde `el` começa na janela sem nada rolado: nem a página (celular) nem as áreas em volta dele (o corpo do AppShell). */
export function topoSemRolar(el: Element): number {
  let topo = el.getBoundingClientRect().top + window.scrollY;
  for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) topo += a.scrollTop * zoomDe(a);
  return topo;
}

/** De onde `el` começa até a base da janela, menos o recuo e a borda de baixo de quem o contém (o cartão, a página), até o `main`. Em px da tela. */
export function espacoAteABase(el: Element): number {
  let embaixo = 0;
  for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
    const e = getComputedStyle(a);
    embaixo += ((parseFloat(e.paddingBottom) || 0) + (parseFloat(e.borderBottomWidth) || 0)) * zoomDe(a);
    if (a.tagName === "MAIN") break;
  }
  return window.innerHeight - topoSemRolar(el) - embaixo;
}

/** A altura da área: a de `espacoAteABase`, nos px dela. Não depende do conteúdo. `null` enquanto desligada. */
export function useAlturaAteABase(ref: RefObject<HTMLElement | null>, ligada: boolean, minima: number): number | null {
  const [altura, setAltura] = useState<number | null>(null);
  const escala = useScreenScale();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!ligada || !el) {
      setAltura(null);
      return;
    }
    const medir = () => setAltura(Math.max(minima * escala, espacoAteABase(el) / zoomDe(el)));
    window.addEventListener("resize", medir);
    // o que vem acima muda de altura (a barra de rolagem das abas), entra ou sai (um aviso)
    const ro = new ResizeObserver(medir);
    ro.observe(document.documentElement);
    const acima = () => {
      medir();
      for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
        for (let v = a.previousElementSibling; v; v = v.previousElementSibling) ro.observe(v);
      }
    };
    acima();
    const vizinhos = new MutationObserver(acima);
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) vizinhos.observe(a, { childList: true });
    return () => {
      window.removeEventListener("resize", medir);
      ro.disconnect();
      vizinhos.disconnect();
    };
  }, [ref, ligada, minima, escala]);
  return altura;
}
