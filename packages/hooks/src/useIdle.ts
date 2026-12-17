import { useEffect, useState } from "react";

export interface IdleOptions {
  /**
   * Chave do `localStorage` que junta a atividade de todas as janelas da mesma origem: a janela parada não fica ociosa
   * enquanto outra está em uso (sair por ociosidade numa derrubaria a sessão da outra).
   */
  shareKey?: string;
}

const EVENTOS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"] as const;

function lerCompartilhado(chave: string | undefined): number {
  if (!chave) return 0;
  try {
    const valor = Number(localStorage.getItem(chave));
    // horário no futuro (relógio errado ou valor forjado) não conta: adiaria a ociosidade para sempre
    return Number.isFinite(valor) && valor > 0 && valor <= Date.now() ? valor : 0;
  } catch {
    return 0;
  }
}

/**
 * true quando ninguém mexe (ponteiro, teclado, rolagem, toque) há `ms` milissegundos; volta a false com a próxima
 * atividade. Para bloquear a tela de um computador compartilhado. `ms` de 0 ou menos desliga.
 */
export function useIdle(ms: number, { shareKey }: IdleOptions = {}): boolean {
  const [ocioso, setOcioso] = useState(false);
  useEffect(() => {
    if (ms <= 0) return;
    let ultima = Date.now();
    let gravada = 0;
    let relogio: ReturnType<typeof setTimeout> | undefined;
    const conferir = () => {
      const parado = Date.now() - Math.max(ultima, lerCompartilhado(shareKey));
      if (parado >= ms) setOcioso(true);
      // segue conferindo depois de ocioso: a atividade seguinte zera e o prazo precisa voltar a contar
      relogio = setTimeout(conferir, parado >= ms ? ms : ms - parado);
    };
    const mexeu = () => {
      ultima = Date.now();
      setOcioso(false);
      // uma gravação por segundo basta: o pointermove dispara a cada quadro
      if (shareKey && ultima - gravada >= 1000) {
        gravada = ultima;
        try {
          localStorage.setItem(shareKey, String(ultima));
        } catch {
          // sem localStorage: cada janela conta a sua
        }
      }
    };
    const deOutraJanela = (e: StorageEvent) => {
      if (e.key === shareKey) setOcioso(false);
    };
    for (const evento of EVENTOS) window.addEventListener(evento, mexeu, { passive: true, capture: true });
    window.addEventListener("storage", deOutraJanela);
    mexeu();
    relogio = setTimeout(conferir, ms);
    return () => {
      for (const evento of EVENTOS) window.removeEventListener(evento, mexeu, { capture: true });
      window.removeEventListener("storage", deOutraJanela);
      clearTimeout(relogio);
    };
  }, [ms, shareKey]);
  return ocioso;
}
