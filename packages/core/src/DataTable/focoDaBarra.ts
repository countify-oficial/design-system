import { useEffect, useRef, type RefObject } from "react";

interface Pedido {
  /** A moldura que rola; recebe o foco quando não resta linha. */
  moldura: RefObject<HTMLDivElement | null>;
  /** Os ids das linhas à vista, na ordem. */
  ids: string[];
  escolhidas: string[];
  loading: boolean | undefined;
}

/**
 * Quando a ação desmarca as linhas, a barra some com o foco dentro: ele volta à caixa da primeira linha que estava marcada, ou de
 * quem ficou no lugar dela. Senão, o teclado recomeçaria do alto da página. Quem foi para outro lugar fica onde está.
 */
export function useFocoDaBarra({ moldura, ids, escolhidas, loading }: Pedido) {
  const barra = useRef<HTMLDivElement>(null);
  const lugar = useRef(0);
  // quem tem o foco por causa da barra: o botão dela e, depois, a linha. Fica guardado mesmo sem o foco: o botão que some ou se apaga
  // com a ação o larga antes, e a linha pode sair só quando os dados chegam
  const dono = useRef<{ el: Element; teclado: boolean }>(null);
  const fechada = escolhidas.length === 0;

  const devolver = () => {
    if (loading || !moldura.current || !dono.current) return;
    // só as linhas desta tabela, e não as de outra aberta dentro de um detalhe
    const caixas = moldura.current.querySelector("tbody")?.querySelectorAll<HTMLElement>(":scope > tr > [data-row-select] input") ?? [];
    const volta = caixas[lugar.current] ?? [...caixas].at(-1) ?? moldura.current;
    const { teclado } = dono.current;
    dono.current = { el: volta, teclado };
    // com o mouse, a página não rola até a linha
    volta.focus({ preventScroll: !teclado });
  };

  // só a pessoa tira o foco daqui, indo a outro lugar. O blur não serve: ele também vem do botão que some. A janela que a barra abriu
  // não é outro lugar: ao fechar, ela devolve o foco
  useEffect(() => {
    const foiEmbora = (e: Event) => {
      const alvo = e.target as Element;
      if (alvo !== dono.current?.el && !barra.current?.contains(alvo) && !alvo.closest("[aria-modal]")) dono.current = null;
    };
    document.addEventListener("focusin", foiEmbora);
    document.addEventListener("pointerdown", foiEmbora);
    return () => {
      document.removeEventListener("focusin", foiEmbora);
      document.removeEventListener("pointerdown", foiEmbora);
    };
  }, []);

  // a cada desenho, e depois dos efeitos de quem fecha junto: a janela de confirmação devolve o foco ao botão da barra
  useEffect(() => {
    if (!fechada) lugar.current = Math.max(0, ids.findIndex((id) => escolhidas.includes(id)));
    else if (document.activeElement === document.body || barra.current?.contains(document.activeElement)) devolver();
  });

  return {
    ref: barra,
    onFocus: (e: { target: Element }) => {
      dono.current = { el: e.target, teclado: e.target.matches(":focus-visible") };
      // o foco que chega com a barra já saindo
      if (fechada) devolver();
    },
  };
}
