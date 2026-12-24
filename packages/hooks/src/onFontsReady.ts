/**
 * Avisa quando a letra do app está pronta: até lá a página usa a provisória, que tem outra largura e outra altura. Pede a
 * letra: no Safari, o `loadingdone` não vem e o `fonts.check` responde que sim antes da hora. Se ela já estava pronta, avisa
 * logo em seguida. Devolve como parar de esperar.
 */
export function onFontsReady(pronta: () => void): () => void {
  const fontes = (document as Partial<Document>).fonts;
  const estilo = getComputedStyle(document.documentElement);
  const token = (nome: string) => estilo.getPropertyValue(`--cf-font-${nome}`).trim();
  let esperando = true;
  if (fontes && token("sans"))
    // se uma falhar, as outras valem
    void Promise.allSettled(["regular", "medium", "bold"].map((peso) => fontes.load(`${token(`weight-${peso}`)} 15px ${token("sans")}`))).then(() => {
      if (esperando) pronta();
    });
  return () => {
    esperando = false;
  };
}
