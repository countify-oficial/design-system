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

/** A parte do alvo à vista, se está na coluna do aviso; `undefined` se está rolado para fora ou atrás de uma janela. */
function parteAVista(raiz: HTMLElement, el: Element, esquerda: number, direita: number) {
  const r = el.getBoundingClientRect();
  const e = Math.max(r.left, esquerda);
  const largura = Math.min(r.right, direita) - e;
  const cima = Math.max(r.top, 0);
  const baixo = Math.min(r.bottom, window.innerHeight);
  if (r.width <= 2 || r.height <= 2 || largura < 1 || baixo - cima < 1) return undefined;
  const aVista = (y: number) =>
    [0.1, 0.5, 0.9].some((p) => {
      const quem = document.elementsFromPoint(e + largura * p, y).find((x) => !raiz.contains(x));
      return quem !== undefined && el.contains(quem);
    });
  // a rolagem sempre deixa à vista uma das pontas, ou o meio, se corta dos dois lados
  const visto = [(cima + baixo) / 2, cima + 1, baixo - 1].find(aVista);
  if (visto === undefined) return undefined;
  // a borda da rolagem corta o alvo: de 4 em 4 px até a parte que se vê
  let de = cima;
  while (de + 1 < visto && !aVista(de + 1)) de += 4;
  let ate = baixo;
  while (ate - 1 > visto && !aVista(ate - 1)) ate -= 4;
  return { left: r.left, right: r.right, cima: Math.max(cima, de - 4), baixo: Math.min(baixo, ate + 4) };
}

/** Quanto o aviso sobe, em px. 0: já está livre, ou não há onde caber. */
function subida(raiz: HTMLElement): number {
  const avisos = [...raiz.children].map((el) => el.getBoundingClientRect());
  const folga = parseFloat(getComputedStyle(raiz).rowGap) || 0;
  const topo = Math.min(...avisos.map((a) => a.top));
  const esquerda = Math.min(...avisos.map((a) => a.left)) - folga;
  const direita = Math.max(...avisos.map((a) => a.right)) + folga;
  // o navegador responde uma vez por alvo, e não por altura: numa tela cheia, a conta travaria um computador lento
  const alvos = [...document.querySelectorAll(ALVOS)].flatMap((el) => {
    if (raiz.contains(el) || nomeDeCampo(el)) return [];
    const parte = parteAVista(raiz, el, esquerda, direita);
    return parte ? [{ ...parte, campo: el.matches(CAMPOS) && el !== document.activeElement }] : []; // o campo em uso não se cobre
  });

  const cobre = (sobe: number, margem: number, p: (typeof alvos)[number]) =>
    avisos.some(
      (a) =>
        Math.min(p.right, a.right + margem) - Math.max(p.left, a.left - margem) >= 1 &&
        Math.min(p.baixo, a.bottom - sobe + margem) - Math.max(p.cima, a.top - sobe - margem) >= 1,
    );
  const procurar = (ate: number, contam: typeof alvos, margem = folga) =>
    // o primeiro lugar livre é o de sempre, ou logo acima de um alvo
    [0, ...contam.flatMap(({ cima }) => avisos.map((a) => a.bottom + margem - cima))]
      .filter((sobe) => sobe >= 0 && topo - sobe >= ate)
      .sort((a, b) => a - b)
      .find((sobe) => !contam.some((alvo) => cobre(sobe, margem, alvo)));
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
