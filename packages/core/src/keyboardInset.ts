/**
 * Ref das janelas presas à tela (Modal, Drawer): grava em --keyboard-inset a altura do teclado virtual que as cobre. No
 * iPhone e no Android, o teclado encolhe só a área visível (visualViewport), e não a janela em que o `fixed` se apoia.
 */
export function keyboardInset(el: HTMLElement | null): (() => void) | undefined {
  const v = window.visualViewport;
  if (!el || !v) return undefined;
  const medir = () => {
    // com a tela ampliada pelos dedos, a área visível também encolhe, sem teclado
    const altura = v.scale > 1 ? 0 : Math.max(0, window.innerHeight - v.height - v.offsetTop);
    el.style.setProperty("--keyboard-inset", `${altura}px`);
    return altura;
  };
  const aoMudar = () => {
    const campo = document.activeElement;
    // a janela encolheu: o campo em que se digita volta para a parte à vista
    if (medir() > 0 && el.contains(campo)) campo?.scrollIntoView({ block: "nearest" });
  };
  medir();
  v.addEventListener("resize", aoMudar);
  v.addEventListener("scroll", medir);
  return () => {
    v.removeEventListener("resize", aoMudar);
    v.removeEventListener("scroll", medir);
  };
}
