import type { MouseEvent } from "react";

/**
 * O HTML não tem "só leitura" para caixa, opção e interruptor. O clique desfeito devolve a marca que estava (o espaço e as setas
 * também chegam como clique), e o controle continua com a cor e o foco, ao contrário do desabilitado.
 */
export const soLeitura = (readOnly: boolean | undefined) =>
  readOnly ? { onClick: (e: MouseEvent<HTMLInputElement>) => e.preventDefault(), onChange: () => undefined } : {};
