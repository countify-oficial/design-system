import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";
import { espacoAteABase, zoomDe } from "../alturaAteABase";

/** Primer: página padrão de 20 linhas. Também a do pageSize="fit" quando não há o que medir: em fichas (celular), escondida, fora do navegador. */
export const POR_PAGINA = 20;

// nem numa janela baixa a página fica com menos que isto
const MINIMO = 3;

/** Em px da tela. */
interface Medida {
  /** A de cada linha à vista; nenhuma, em fichas. */
  alturas: number[];
  /** O que as linhas têm até a base da janela. */
  espaco: number;
  /** O que as páginas embaixo da tabela tiram dele. */
  rodape: number;
}

/** null: sem medida (escondida). O que na moldura não é linha (cabeçalho, total, bordas, barra de rolagem) sai do espaço. */
function medir(moldura: HTMLElement): Medida | null {
  const tabela = moldura.querySelector<HTMLTableElement>(":scope > table");
  const [corpo] = tabela?.tBodies ?? [];
  const raiz = moldura.parentElement;
  const altura = (e: Element) => e.getBoundingClientRect().height;
  if (!raiz || !tabela?.tHead || !corpo || !altura(corpo)) return null;
  const estilo = getComputedStyle(raiz);
  const px = (valor: string) => (parseFloat(valor) || 0) * zoomDe(raiz);
  const paginas = raiz.querySelector(":scope > [data-pages]");
  const linhas = [...corpo.rows].filter((r) => !r.hasAttribute("data-detail") && !r.querySelector("[data-empty]")).map(altura);
  return {
    // vazia ou com falha, a altura do cabeçalho é a mais perto da de uma linha
    alturas: getComputedStyle(tabela.tHead).display === "none" ? [] : linhas.length > 0 ? linhas : [altura(tabela.tHead)],
    espaco: espacoAteABase(moldura) - (altura(moldura) - altura(corpo)),
    rodape: px(estilo.rowGap) + (paginas ? altura(paginas) : px(estilo.getPropertyValue("--cf-touch-target"))),
  };
}

/** Pela altura de cada linha, e não pela da mais alta; cabendo todas, mais as que a sobra leva pela altura média. */
function cabemEm(alturas: number[], espaco: number): number {
  let soma = 0;
  for (const [i, altura] of alturas.entries()) {
    if (soma + altura > espaco) return i;
    soma += altura;
  }
  return alturas.length + Math.floor((espaco - soma) / (soma / alturas.length));
}

function quantasCabem({ alturas, espaco, rodape }: Medida, total: number): number {
  if (alturas.length === 0) return POR_PAGINA;
  // a lista que cabe inteira não tem páginas embaixo
  const inteira = cabemEm(alturas, espaco);
  return inteira >= total ? inteira : cabemEm(alturas, espaco - rodape);
}

/**
 * pageSize="fit": as linhas de uma página que cabem na janela, avisadas em `aoMudar`. Mede a página 1, e as outras ficam com o
 * tamanho dela: medir cada uma mudaria onde a seguinte começa. Mudou a janela, a largura ou o zoom, ou a tabela escondida
 * apareceu: mede de novo em qualquer página, e segue na que tem a primeira linha que estava à vista.
 */
export function useLinhasQueCabem({ ligada, moldura, ids, total, pagina, irPara, aoMudar }: {
  ligada: boolean;
  /** A área que rola em volta da tabela. */
  moldura: RefObject<HTMLElement | null>;
  /** Os das linhas à vista; null enquanto carrega. */
  ids: string[] | null;
  total: number;
  pagina: number;
  irPara: (pagina: number) => void;
  aoMudar: (n: number) => void;
}) {
  const linhas = ids && ids.map((id) => `${id}\n`).join("");
  // teto: com tantas destas linhas já não coube. Sem ele, a linha alta entraria e sairia sem parar (e, em `manual`, cada troca é um pedido)
  const ultima = useRef({ n: 0, janela: "", linhas: "", teto: Infinity });
  const contar = useEffectEvent((outrasLinhas: boolean) => {
    const el = moldura.current;
    const medida = el && medir(el);
    const antes = ultima.current;
    if (antes.n && (!medida || linhas === null)) return;
    const janela = medida ? `${el.offsetWidth} ${window.innerHeight} ${medida.alturas.length === 0 ? "fichas" : ""}` : "";
    const mesmaJanela = janela === antes.janela;
    if (antes.n && mesmaJanela && (pagina > 1 || !outrasLinhas)) return;
    const mesmasLinhas = !!linhas && !!antes.linhas && (linhas.startsWith(antes.linhas) || antes.linhas.startsWith(linhas));
    const teto = mesmaJanela && mesmasLinhas ? antes.teto : Infinity;
    const n = Math.max(MINIMO, Math.min(medida ? quantasCabem(medida, total) : POR_PAGINA, teto - 1));
    // a lista inteira já está na tela: outro tamanho de página só a pediria de novo
    const fica = antes.n > 0 && (n === antes.n || (total <= antes.n && total <= n));
    ultima.current = { n: fica ? antes.n : n, janela, linhas: linhas ?? "", teto: medida && n < medida.alturas.length ? medida.alturas.length : teto };
    if (fica) return;
    if (antes.n) irPara(Math.floor(((pagina - 1) * antes.n) / n) + 1);
    aoMudar(n);
  });
  useLayoutEffect(() => {
    if (ligada) contar(true);
    // o total também: com ele, o rodapé das páginas aparece e some
  }, [ligada, linhas, total]);
  useLayoutEffect(() => {
    const el = moldura.current;
    if (!ligada || !el) return;
    const daJanela = () => contar(false);
    window.addEventListener("resize", daJanela);
    // a largura muda sem a janela mudar: o menu recolheu, a tela foi para o lado de outra, a aba escondida apareceu
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(daJanela);
    observador?.observe(el);
    return () => {
      window.removeEventListener("resize", daJanela);
      observador?.disconnect();
    };
  }, [ligada, moldura]);
}
