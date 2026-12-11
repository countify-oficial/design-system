import { useEffect, useState } from "react";

/**
 * true depois de `ms` milissegundos (na hora com 0 ou menos): o carregando que só aparece se demorar. Ao voltar de 0
 * para um tempo (o Skeleton que some e volta), a contagem recomeça.
 */
export function useDelay(ms: number): boolean {
  const [passou, setPassou] = useState(false);
  useEffect(() => {
    if (ms <= 0) return;
    const t = setTimeout(() => setPassou(true), ms);
    return () => {
      clearTimeout(t);
      setPassou(false);
    };
  }, [ms]);
  return ms <= 0 || passou;
}
