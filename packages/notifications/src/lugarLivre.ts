// O aviso fica no lugar de sempre; com um botão embaixo dele, sobe até o primeiro espaço livre.

const CAMPOS = 'input:not([type="checkbox"], [type="radio"], [type="button"], [type="submit"], [type="reset"]), select, textarea';
const ALVOS = 'a[href], button, input, select, summary, textarea, :is([role="button"], [role="checkbox"], [role="link"], [role="menuitem"], [role="option"], [role="radio"], [role="slider"], [role="switch"], [role="tab"])';

/** Tempo sem rolar nem mudar a tela até procurar de novo, em ms: o aviso não pula no meio da rolagem. */
const ESPERA = 150;

/** Quanto o aviso sobe, em px. 0: já está livre, ou não há onde caber. */
function subida(raiz: HTMLElement): number {
  const avisos = [...raiz.children].map((el) => el.getBoundingClientRect());
  const folga = parseFloat(getComputedStyle(raiz).rowGap) || 0;
  const topo = Math.min(...avisos.map((a) => a.top));
  const alvos = [...document.querySelectorAll(ALVOS)]
    .filter((el) => !raiz.contains(el))
    .map((el) => ({ el, campo: el.matches(CAMPOS), r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 2 && r.height > 2);

  const cobre = (sobe: number, { el, r }: (typeof alvos)[number]) =>
    avisos.some((a) => {
      const esquerda = Math.max(r.left, a.left - folga);
      const direita = Math.min(r.right, a.right + folga);
      const cima = Math.max(r.top, a.top - sobe - folga);
      const baixo = Math.min(r.bottom, a.bottom - sobe + folga);
      if (direita - esquerda < 1 || baixo - cima < 1) return false;
      // o que está rolado para fora ou atrás de uma janela não conta
      const aVista = document.elementsFromPoint((esquerda + direita) / 2, (cima + baixo) / 2).find((e) => !raiz.contains(e));
      return aVista !== undefined && el.contains(aVista);
    });
  const procurar = (ate: number, contam: typeof alvos) => {
    for (let sobe = 0; topo - sobe >= ate; sobe += folga / 2 || 4) if (!contam.some((alvo) => cobre(sobe, alvo))) return sobe;
    return undefined;
  };
  // até o meio da tela, sem cobrir nada; não achou: por cima de um campo de digitar, nunca de um botão
  return procurar(window.innerHeight / 2, alvos) ?? procurar(folga, alvos.filter((alvo) => !alvo.campo)) ?? 0;
}

/** `ref` de quem segura os avisos: escolhe o lugar ao aparecer e de novo quando a tela rola, muda de tamanho ou de conteúdo. */
export function ficarNoLugarLivre(raiz: HTMLElement | null): (() => void) | undefined {
  if (!raiz) return undefined;
  let relogio: ReturnType<typeof setTimeout> | undefined;
  const colocar = () => {
    raiz.style.translate = "";
    const sobe = subida(raiz);
    if (sobe) raiz.style.translate = `0 ${String(-sobe)}px`;
  };
  const depois = () => {
    clearTimeout(relogio);
    relogio = setTimeout(() => {
      // com o mouse ou o foco nele, não foge da pessoa: procura quando ela sair
      if (!raiz.matches(":hover, :focus-within")) colocar();
    }, ESPERA);
  };
  // outro aviso ou outro texto: já, antes de aparecer; a tela atrás mudou: quando ela sossegar
  const mudou = new MutationObserver((mudancas) => (mudancas.some((m) => raiz.contains(m.target)) ? colocar() : depois()));
  colocar();
  mudou.observe(document.body, { childList: true, subtree: true, characterData: true });
  window.addEventListener("scroll", depois, { capture: true, passive: true });
  window.addEventListener("resize", depois);
  raiz.addEventListener("pointerleave", depois);
  raiz.addEventListener("focusout", depois);
  return () => {
    clearTimeout(relogio);
    mudou.disconnect();
    window.removeEventListener("scroll", depois, { capture: true });
    window.removeEventListener("resize", depois);
    raiz.removeEventListener("pointerleave", depois);
    raiz.removeEventListener("focusout", depois);
  };
}
