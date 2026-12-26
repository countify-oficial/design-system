import { useEffect, useRef, type RefObject } from "react";

interface Pedido {
  /** A moldura que rola, dentro da raiz da tabela. */
  moldura: RefObject<HTMLDivElement | null>;
  /** Os ids das linhas à vista, na ordem. */
  ids: string[];
  escolhidas: string[];
  loading: boolean | undefined;
}

/**
 * Quando a ação desmarca as linhas, a barra some com o foco dentro: ele volta à caixa da primeira linha que estava marcada, ou de
 * quem ficou no lugar dela. Senão, o teclado recomeçaria do alto da página. Quem está com o foco em outro lugar fica onde está.
 */
export function useFocoDaBarra({ moldura, ids, escolhidas, loading }: Pedido) {
  const barra = useRef<HTMLDivElement>(null);
  const lugar = useRef(0);
  // quem tem o foco por causa da barra; se ele sair da página (a linha que some quando os dados chegam), o foco vai para o próximo
  const dono = useRef<Element>(null);
  const fechada = escolhidas.length === 0;

  const devolver = (atual: Element) => {
    dono.current = atual;
    const raiz = moldura.current?.parentElement;
    if (loading || !raiz) return;
    // só as linhas desta tabela, e não as de outra aberta dentro de um detalhe
    const caixas = raiz.querySelector("tbody")?.querySelectorAll<HTMLElement>(":scope > tr > [data-row-select] input") ?? [];
    const volta = caixas[lugar.current] ?? [...caixas].at(-1) ?? raiz.querySelector<HTMLElement>("button:enabled, input:enabled, a[href]");
    if (!volta) return;
    // com o mouse, a página não rola até a linha
    volta.focus({ preventScroll: !atual.matches(":focus-visible") });
    dono.current = volta;
  };

  // a cada desenho, e depois dos efeitos de quem fecha junto: a janela de confirmação devolve o foco ao botão da barra
  useEffect(() => {
    if (!fechada) {
      lugar.current = Math.max(0, ids.findIndex((id) => escolhidas.includes(id)));
      dono.current = null;
      return;
    }
    const foco = document.activeElement;
    if (foco && barra.current?.contains(foco)) devolver(foco);
    else if (dono.current && !dono.current.isConnected && foco === document.body) devolver(dono.current);
    else if (dono.current?.isConnected && foco !== dono.current) dono.current = null;
  });

  return {
    ref: barra,
    // o foco que chega com a barra já saindo
    onFocus: (e: { target: Element }) => {
      if (fechada) devolver(e.target);
    },
  };
}
