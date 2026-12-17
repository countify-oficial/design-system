import type { ComboboxItem } from "@countify-oficial/provider";
import { useState } from "react";

/** As opções já vistas, pelo valor: com a busca no servidor, a escolhida pode não estar na lista da busca de agora. */
export function useVistos(itens: ComboboxItem[]): Map<string, ComboboxItem> {
  const [vistos, setVistos] = useState(() => new Map(itens.map((i) => [i.value, i])));
  // estado derivado das props, acertado no próprio render (o padrão do React para isso)
  if (itens.some((i) => vistos.get(i.value)?.label !== i.label)) {
    const novos = new Map([...vistos, ...itens.map((i) => [i.value, i] as const)]);
    setVistos(novos);
    return novos;
  }
  return vistos;
}
