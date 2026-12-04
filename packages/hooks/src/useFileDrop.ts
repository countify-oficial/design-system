import { useRef, useState, type DragEvent } from "react";

export interface FileDropOptions<T> {
  /** O que o arrasto sobre a área quer dizer (lido a cada dragenter e dragover); null: não traz arquivo, a área não reage. */
  check: (data: DataTransfer) => T | null;
  /** Os arquivos soltos (já com `check` diferente de null). */
  onDrop: (files: File[]) => void;
  /** Desligada: não reage nem recebe (mas o arquivo solto em cima continua não abrindo no navegador). */
  disabled?: boolean | undefined;
}

/**
 * Área de soltar arquivos (web): o estado do arrasto (`over`, null fora dele) e os quatro handlers para a área.
 * Conta as entradas e saídas: passar por cima de um filho não apaga o destaque.
 */
export function useFileDrop<T>({ check, onDrop, disabled }: FileDropOptions<T>) {
  const [over, setOver] = useState<T | null>(null);
  const dentro = useRef(0);
  // com arquivo, o navegador não abre o que foi solto em cima: a área diz que aceita (ou que não, desligada)
  const ler = (e: DragEvent) => {
    const v = check(e.dataTransfer);
    if (v === null) return null;
    e.preventDefault();
    if (disabled) {
      e.dataTransfer.dropEffect = "none";
      return null;
    }
    return v;
  };
  const sair = () => {
    dentro.current = 0;
    setOver(null);
  };
  return {
    over,
    dropProps: {
      onDragEnter: (e: DragEvent) => {
        dentro.current += 1;
        setOver(ler(e));
      },
      onDragOver: (e: DragEvent) => {
        setOver(ler(e));
      },
      onDragLeave: () => {
        dentro.current -= 1;
        if (dentro.current <= 0) sair();
      },
      onDrop: (e: DragEvent) => {
        sair();
        if (ler(e) !== null) onDrop(Array.from(e.dataTransfer.files));
      },
    },
  };
}
