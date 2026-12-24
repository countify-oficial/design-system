import { useScreenScale } from "@countify-oficial/hooks";
import { autoUpdate, computePosition, flip, hide, offset, shift } from "@floating-ui/react";
import { useEffect, useRef, type RefObject } from "react";

/**
 * O balão do erro no campo de tabela (variant cell), ao passar o mouse ou focar: fixo na janela, porque a moldura da
 * tabela cortaria o que passa da borda. Fica em cima do campo, volta para dentro da janela e só desce se faltar espaço.
 * O CSS mostra e esconde; aqui só se calcula o lugar, a partir da primeira vez que ele aparece.
 */
export function useCellError(hasError: boolean): RefObject<HTMLParagraphElement | null> {
  const ref = useRef<HTMLParagraphElement>(null);
  const escala = useScreenScale();
  useEffect(() => {
    const message = ref.current;
    const wrapper = message?.parentElement;
    const field = wrapper?.querySelector(':scope > [data-variant="cell"]');
    if (!hasError || !message || !wrapper || !field) return;
    let stop: (() => void) | undefined;
    const place = () => {
      stop ??= autoUpdate(field, message, () => {
        void computePosition(field, message, { strategy: "fixed", placement: "top-start", middleware: [offset(4 * escala), flip(), shift({ padding: 8 * escala }), hide()] }).then(({ x, y, middlewareData }) => {
          message.style.setProperty("--error-x", `${x}px`);
          message.style.setProperty("--error-y", `${y}px`);
          message.toggleAttribute("data-away", !!middlewareData.hide?.referenceHidden); // o campo rolou para fora: o balão some, mas o leitor de tela ainda o acha
        });
      });
    };
    if (wrapper.matches(":hover, :focus-within")) place();
    wrapper.addEventListener("pointerenter", place);
    wrapper.addEventListener("focusin", place);
    return () => {
      wrapper.removeEventListener("pointerenter", place);
      wrapper.removeEventListener("focusin", place);
      stop?.();
    };
  }, [hasError, escala]);
  return ref;
}
