import { useLayoutEffect, useState, type RefObject } from "react";

/**
 * A altura da área: de onde ela começa até a base da janela, menos o recuo de baixo de quem a contém (a margem da página). Não
 * depende do conteúdo dela. `null` enquanto desligada.
 */
export function useAlturaAteABase(ref: RefObject<HTMLElement | null>, ligada: boolean, minima: number): number | null {
  const [altura, setAltura] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!ligada || !el) {
      setAltura(null);
      return;
    }
    let abaixo = 0;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) abaixo += parseFloat(getComputedStyle(a).paddingBottom) || 0;
    const medir = () => setAltura(Math.max(minima, window.innerHeight - (el.getBoundingClientRect().top + window.scrollY) - abaixo));
    medir();
    window.addEventListener("resize", medir);
    // o que vem acima muda de altura (a barra de rolagem das abas, um aviso): a página cresce ou o vizinho de cima muda
    // shortcut: só vê os vizinhos de cima que já existiam ao ligar; um aviso novo que some depois só conta no resize
    const ro = new ResizeObserver(medir);
    ro.observe(document.documentElement);
    for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
      for (let v = a.previousElementSibling; v; v = v.previousElementSibling) ro.observe(v);
    }
    return () => {
      window.removeEventListener("resize", medir);
      ro.disconnect();
    };
  }, [ref, ligada, minima]);
  return altura;
}
