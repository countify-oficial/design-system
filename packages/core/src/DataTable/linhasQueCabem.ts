import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";
import { espacoAteABase, zoomDe } from "../alturaAteABase";

/** Primer: página padrão de 20 linhas. Também a do pageSize="fit" quando não há o que medir: em fichas (celular), escondida, fora do navegador. */
export const POR_PAGINA = 20;

// nem numa janela baixa a página fica com menos que isto
const MINIMO = 3;

/** As letras da página, que chegam depois dela. Fora do navegador, não há. */
export const letras = (): FontFaceSet | undefined => (document as Partial<Document>).fonts;

/** Alturas em px da tela. */
interface Medida {
  /** Virou lista de fichas: a página não segue a altura da janela. */
  fichas: boolean;
  /** A de cada linha à vista. */
  alturas: number[];
  /** O que as linhas têm até a base da janela. */
  espaco: number;
  /** O que as páginas embaixo da tabela tiram dele. */
  rodape: number;
  largura: number;
}

/**
 * A largura da moldura, nos px dela, mais a das barras de rolagem em volta: a linha alta que faz a barra aparecer estreita a
 * tabela, e isso não é outra janela.
 */
function larguraComBarras(moldura: HTMLElement): number {
  let barras = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
  for (let a = moldura.parentElement; a && a !== document.documentElement; a = a.parentElement) {
    // em linha, sem caixa própria: clientWidth 0
    if (a.clientWidth) barras += (a.offsetWidth - a.clientWidth) * zoomDe(a);
  }
  return moldura.offsetWidth + barras / zoomDe(moldura);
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
    fichas: getComputedStyle(tabela.tHead).display === "none",
    // vazia ou com falha, a altura do cabeçalho é a mais perto da de uma linha
    alturas: linhas.length > 0 ? linhas : [altura(tabela.tHead)],
    espaco: espacoAteABase(moldura) - (altura(moldura) - altura(corpo)),
    rodape: px(estilo.rowGap) + (paginas ? altura(paginas) : px(estilo.getPropertyValue("--cf-touch-target"))),
    largura: larguraComBarras(moldura),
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

function quantasCabem({ fichas, alturas, espaco, rodape }: Medida, total: number): number {
  if (fichas) return POR_PAGINA;
  // a lista que cabe inteira não tem páginas embaixo
  const inteira = cabemEm(alturas, espaco);
  return inteira >= total ? inteira : cabemEm(alturas, espaco - rodape);
}

/** A última conta. */
interface Conta {
  n: number;
  largura: number;
  altura: number;
  linhas: string;
  fichas: boolean;
  /**
   * Com tantas destas linhas já não coube, na altura ou (em fichas) na largura. Sem ele, a linha alta ou comprida entraria e
   * sairia sem parar, e, em `manual`, cada troca é um pedido.
   */
  teto: number;
  /**
   * A página a que a troca de tamanho levou e a primeira linha que a pessoa via antes dela. A conta seguinte parte desta linha:
   * partindo do começo da página, cada passo da janela que se arrasta levaria a pessoa um pouco para trás.
   */
  lugar: { pagina: number; primeira: number } | null;
  /** As linhas do tamanho novo ainda não chegaram. */
  trocando: boolean;
}

/**
 * pageSize="fit": as linhas de uma página que cabem na janela, avisadas em `aoMudar`. Mede a página 1, e as outras ficam com o
 * tamanho dela, mesmo quando uma linha comprida as põe em fichas: medir cada uma mudaria onde a seguinte começa. Mudou a janela,
 * a largura ou o zoom, ou a tabela escondida apareceu: mede de novo em qualquer página, e segue na que tem a primeira linha que
 * estava à vista.
 */
export function useLinhasQueCabem({ ligada, moldura, decidirModo, ids, total, pagina, irPara, aoMudar }: {
  ligada: boolean;
  /** A área que rola em volta da tabela. */
  moldura: RefObject<HTMLElement | null>;
  /** A tabela decide, na largura de agora, se vira fichas. Quem chama também decide a cada render. */
  decidirModo: () => void;
  /** Os das linhas à vista; null enquanto carrega. */
  ids: string[] | null;
  total: number;
  pagina: number;
  irPara: (pagina: number) => void;
  aoMudar: (n: number) => void;
}) {
  const linhas = ids && ids.map((id) => `${id}\n`).join("");
  const ultima = useRef<Conta>({ n: 0, largura: 0, altura: 0, linhas: "", fichas: false, teto: Infinity, lugar: null, trocando: false });
  const contar = useEffectEvent((outrasLinhas: boolean) => {
    if (!outrasLinhas) decidirModo();
    const el = moldura.current;
    const medida = el && medir(el);
    const antes = ultima.current;
    if (antes.n && (!medida || linhas === null)) return;
    if (outrasLinhas) {
      // as da troca de tamanho chegaram; as seguintes são de outra página ou de outra lista, e a pessoa está no começo dela
      if (!antes.trocando) antes.lugar = null;
      antes.trocando = false;
    }
    const largura = medida?.largura ?? 0;
    const altura = window.innerHeight;
    // 2: o arredondamento das barras
    const mesmaJanela =
      Math.abs(largura - antes.largura) < 2 &&
      altura === antes.altura &&
      // as mesmas linhas passaram de fichas a tabela, ou o contrário: mudaram as colunas, e a conta era da outra forma
      !(medida && linhas === antes.linhas && medida.fichas !== antes.fichas);
    if (antes.n && mesmaJanela && (pagina > 1 || !outrasLinhas)) return;
    const mesmasLinhas = !!linhas && !!antes.linhas && (linhas.startsWith(antes.linhas) || antes.linhas.startsWith(linhas));
    const teto = mesmaJanela && mesmasLinhas ? antes.teto : Infinity;
    const n = Math.max(MINIMO, Math.min(medida ? quantasCabem(medida, total) : POR_PAGINA, teto - 1));
    // a lista inteira já está na tela: outro tamanho de página só a pediria de novo
    const fica = antes.n > 0 && (n === antes.n || (total <= antes.n && total <= n));
    const primeira = antes.lugar?.pagina === pagina ? antes.lugar.primeira : (pagina - 1) * antes.n;
    const nova = Math.floor(primeira / n) + 1;
    ultima.current = {
      n: fica ? antes.n : n,
      largura,
      altura,
      linhas: linhas ?? "",
      fichas: medida?.fichas ?? false,
      teto: !medida ? teto : medida.fichas ? POR_PAGINA + 1 : n < medida.alturas.length ? medida.alturas.length : teto,
      lugar: fica ? antes.lugar : { pagina: nova, primeira },
      trocando: !fica,
    };
    if (fica) return;
    if (antes.n && nova !== pagina) irPara(nova);
    aoMudar(n);
  });
  useLayoutEffect(() => {
    if (ligada) contar(true);
    // o total também: com ele, o rodapé das páginas aparece e some
  }, [ligada, linhas, total]);
  useLayoutEffect(() => {
    const el = moldura.current;
    if (!ligada || !el) return;
    // no quadro seguinte: dentro do observador, decidir o modo mudaria a altura do que outros vigiam ("ResizeObserver loop" no Safari)
    let quadro = 0;
    const daJanela = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => contar(false));
    };
    // a letra provisória tem outra largura e outra altura: a conta feita com ela não vale. Largura 0: como se fosse outra janela
    const daLetra = () => {
      ultima.current.largura = 0;
      daJanela();
    };
    window.addEventListener("resize", daJanela);
    letras()?.addEventListener("loadingdone", daLetra);
    // a largura muda sem a janela mudar: o menu recolheu, a tela foi para o lado de outra, a aba escondida apareceu
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(daJanela);
    observador?.observe(el);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("resize", daJanela);
      letras()?.removeEventListener("loadingdone", daLetra);
      observador?.disconnect();
    };
  }, [ligada, moldura]);
}
