import { useMessages, type ComboboxItem, type ComboboxParsed } from "@countify-oficial/provider";
import type { ReactNode } from "react";
import { Combobox } from "./Combobox";

/** O estado da busca que o app faz no servidor. A consulta é do app; o campo só mostra. */
export interface ComboboxSearchState {
  /** Buscando as opções: sem nenhuma para mostrar, a lista diz "Buscando…" e não "Nada encontrado". */
  loading?: boolean | undefined;
  /** A busca falhou: true usa o texto do provider ("Não foi possível buscar"). Toma o lugar das opções. */
  loadError?: ReactNode;
  /** Com ela, a lista com erro oferece "Tentar de novo", também pelo teclado. */
  onRetry?: (() => void) | undefined;
}

const DE_NOVO = "\u0000retry";

/** Separa o "Tentar de novo" das opções: ele não é um valor. */
export const semRepetir = (escolher: (v: string) => void, onRetry: (() => void) | undefined) => (v: string) => (v === DE_NOVO ? onRetry?.() : escolher(v));

interface OptionsProps extends ComboboxSearchState {
  grupos: ComboboxParsed[];
  escolhidos: string[];
  vazio?: ReactNode;
  withCheckIcon?: boolean | undefined;
  renderOption?: ((item: ComboboxItem) => ReactNode) | undefined;
}

/** Desenha os grupos e as opções; nenhuma → a mensagem de vazio, de busca em andamento ou de falha. */
export function ComboboxOptions({ grupos, escolhidos, vazio, withCheckIcon = true, renderOption, loading, loadError, onRetry }: OptionsProps) {
  const messages = useMessages();
  if (loadError && !loading) {
    return (
      <>
        <Combobox.Empty>{loadError === true ? messages.searchFailed : loadError}</Combobox.Empty>
        {onRetry && <Combobox.Option value={DE_NOVO} withCheckIcon={false}>{messages.retry}</Combobox.Option>}
      </>
    );
  }
  if (grupos.length === 0) {
    const mensagem = loading ? messages.searching : vazio;
    return mensagem === undefined || mensagem === null ? null : <Combobox.Empty>{mensagem}</Combobox.Empty>;
  }
  return grupos.map((g) => {
    const opcoes = g.items.map((i) => (
      <Combobox.Option key={i.value} value={i.value} selected={escolhidos.includes(i.value)} disabled={i.disabled} withCheckIcon={withCheckIcon} description={i.description}>{renderOption ? renderOption(i) : i.label}</Combobox.Option>
    ));
    return g.group === null ? opcoes : <Combobox.Group key={g.group} label={g.group}>{opcoes}</Combobox.Group>;
  });
}
