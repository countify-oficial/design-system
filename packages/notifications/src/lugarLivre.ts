// O aviso fica no lugar de sempre; com um botão embaixo dele, sobe até o primeiro espaço livre.

// a casa da planilha (DataGrid) vale como campo; a do calendário, que se clica, como botão
const CAMPOS = 'input:not([type="checkbox"], [type="radio"], [type="button"], [type="submit"], [type="reset"]), select, textarea, td[role="gridcell"]';
const ALVOS =
  'a[href], button, input, label, select, summary, textarea, [role="button"], [role="checkbox"], [role="gridcell"][tabindex], [role="link"], [role^="menuitem"], [role="option"], [role="radio"], [role="slider"], [role="switch"], [role="tab"], [role="treeitem"]';

/** O texto da caixa de marcar ou da opção se toca como ela; o nome de um campo de digitar, não. */
const nomeDeCampo = (el: Element) => el instanceof HTMLLabelElement && !(el.control instanceof HTMLInputElement && ["checkbox", "radio"].includes(el.control.type));

/** O que muda quando uma seção se abre ou fecha com o conteúdo já na página (Accordion, Collapse). Nunca `style`: o do próprio aviso muda aqui. */
const ABRE_E_FECHA = ["aria-expanded", "data-open", "hidden", "inert", "open"];

/** Tempo sem rolar nem mudar a tela até procurar de novo, em ms: o aviso não pula no meio da rolagem. */
const ESPERA = 150;

/** Quanto o aviso sobe, em px. 0: já está livre, ou não há onde caber. */
function subida(raiz: HTMLElement): number {
  const avisos = [...raiz.children].map((el) => el.getBoundingClientRect());
  if (!avisos.length) return 0;
  const folga = parseFloat(getComputedStyle(raiz).rowGap) || 0;
  const topo = Math.min(...avisos.map((a) => a.top));
  const alvos = [...document.querySelectorAll(ALVOS)]
    .filter((el) => !raiz.contains(el) && !nomeDeCampo(el))
    .map((el) => ({ el, campo: el.matches(CAMPOS) && el !== document.activeElement, r: el.getBoundingClientRect() })) // o campo em uso não se cobre
    .filter(({ r }) => r.width > 2 && r.height > 2);

  const cobre = (sobe: number, margem: number, { el, r }: (typeof alvos)[number]) =>
    avisos.some((a) => {
      const esquerda = Math.max(r.left, a.left - margem);
      const direita = Math.min(r.right, a.right + margem);
      const cima = Math.max(r.top, a.top - sobe - margem);
      const baixo = Math.min(r.bottom, a.bottom - sobe + margem);
      if (direita - esquerda < 1 || baixo - cima < 1) return false;
      // o que está rolado para fora ou atrás de uma janela não conta; de ponta a ponta, porque a borda da rolagem pode cortar o meio
      return [0.1, 0.5, 0.9].some((p) => {
        const aVista = document.elementsFromPoint(esquerda + (direita - esquerda) * p, cima + (baixo - cima) * p).find((e) => !raiz.contains(e));
        return aVista !== undefined && el.contains(aVista);
      });
    });
  const procurar = (ate: number, contam: typeof alvos, margem = folga) => {
    // logo acima de cada alvo, porque numa tabela cheia o vão pode ser menor que o passo; e de passo em passo, porque a rolagem corta alvos ao meio
    const alturas = new Set([0, ...contam.flatMap(({ r }) => avisos.map((a) => a.bottom + margem - r.top))]);
    for (let sobe = 0; topo - sobe >= ate; sobe += folga / 2 || 4) alturas.add(sobe);
    return [...alturas]
      .filter((sobe) => sobe >= 0 && topo - sobe >= ate)
      .sort((a, b) => a - b)
      .find((sobe) => !contam.some((alvo) => cobre(sobe, margem, alvo)));
  };
  const botoes = alvos.filter((alvo) => !alvo.campo);
  // até o meio da tela, sem cobrir nada; não achou: por cima de um campo de digitar, nunca de um botão; ainda não: encostado nos botões
  return procurar(window.innerHeight / 2, alvos) ?? procurar(folga, botoes) ?? procurar(folga, botoes, 0) ?? 0;
}

/** `ref` de quem segura os avisos: escolhe o lugar ao aparecer e de novo quando a tela rola, muda de tamanho ou de conteúdo. */
export function ficarNoLugarLivre(raiz: HTMLElement | null): (() => void) | undefined {
  if (!raiz) return undefined;
  let relogio: ReturnType<typeof setTimeout> | undefined;
  // e não `:hover`, que no toque fica preso depois que o dedo sai
  let emCima = false;
  const colocar = () => {
    raiz.style.translate = "";
    const sobe = subida(raiz);
    if (sobe) raiz.style.translate = `0 ${String(-sobe)}px`;
  };
  const depois = () => {
    clearTimeout(relogio);
    relogio = setTimeout(() => {
      // com o mouse ou o foco nele, não foge da pessoa: procura quando ela sair
      if (!emCima && !raiz.contains(document.activeElement)) colocar();
    }, ESPERA);
  };
  // outro aviso ou outro texto: já, antes de aparecer; a tela atrás mudou: quando ela sossegar
  const mudou = new MutationObserver((mudancas) => (mudancas.some((m) => raiz.contains(m.target)) ? colocar() : depois()));
  const entrou = () => (emCima = true);
  const saiu = () => {
    emCima = false;
    depois();
  };
  colocar();
  mudou.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ABRE_E_FECHA });
  // a seção que se abre empurra a tela até a animação acabar; o foco num campo muda o que se pode cobrir
  const eventos = ["scroll", "resize", "transitionend", "focusin", "focusout"];
  for (const e of eventos) window.addEventListener(e, depois, { capture: true, passive: true });
  raiz.addEventListener("pointerenter", entrou);
  raiz.addEventListener("pointerleave", saiu);
  return () => {
    clearTimeout(relogio);
    mudou.disconnect();
    for (const e of eventos) window.removeEventListener(e, depois, { capture: true });
    raiz.removeEventListener("pointerenter", entrou);
    raiz.removeEventListener("pointerleave", saiu);
  };
}
