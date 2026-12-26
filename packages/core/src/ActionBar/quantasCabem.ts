/** Na barra: cada ação que pode ir para o ⋯ (`action`) e o próprio ⋯ (`more`). */
export const MARCA = "data-action-bar";

/**
 * Quantas ações cabem à vista; as outras vão para o ⋯, que também ocupa lugar. Mede tudo no mesmo quadro, com as escondidas à
 * mostra (`data-measuring`): nada se pinta, e não fica largura antiga guardada.
 */
export function quantasCabem(barra: HTMLElement): number {
  const acoes = [...barra.querySelectorAll(`:scope > [${MARCA}="action"]`)];
  const { left, width } = barra.getBoundingClientRect();
  const centro = left + width / 2;
  const janela = document.documentElement.clientWidth;
  barra.style.removeProperty("--_max");
  // com a barra no meio da tabela, e não da janela, a borda mais perto é que manda
  const daFolha = parseFloat(getComputedStyle(barra).maxWidth) || window.innerWidth;
  const maximo = Math.min(daFolha, 2 * Math.min(centro, janela - centro) - (window.innerWidth - daFolha));
  barra.dataset["measuring"] = "";
  const vao = parseFloat(getComputedStyle(barra).columnGap) || 0;
  const largura = (el: Element) => el.getBoundingClientRect().width;
  const doMais = [...barra.querySelectorAll(`:scope > [${MARCA}="more"]`)].reduce((s, m) => s + largura(m) + vao, 0);
  const larguras = acoes.map((a) => largura(a) + vao);
  let ocupa = largura(barra) - doMais;
  delete barra.dataset["measuring"];
  barra.style.setProperty("--_max", `${maximo}px`);
  // meio pixel: o arredondamento do navegador. Uma ação só não vai para o ⋯, que não pouparia toque nenhum
  if (ocupa <= maximo + 0.5 || acoes.length < 2) return acoes.length;
  ocupa += doMais;
  while (larguras.length > 0 && ocupa > maximo + 0.5) ocupa -= larguras.pop() ?? 0;
  return larguras.length;
}
