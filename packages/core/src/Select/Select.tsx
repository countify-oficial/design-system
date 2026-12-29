import { useControllableState } from "@countify-oficial/hooks";
import { allItems, filterCombobox, parseComboboxData, useComponentProps, useMessages, type ComboboxData, type ComboboxItem } from "@countify-oficial/provider";
import { useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import { CloseButton } from "../CloseButton/CloseButton";
import { Combobox } from "../Combobox/Combobox";
import { ComboboxOptions, semRepetir, type ComboboxSearchState } from "../Combobox/Options";
import { useVistos } from "../Combobox/vistos";
import { Icon } from "../Icon/Icon";
import { InputBase, type InputBaseOwnProps } from "../Input/Input";
import type { PolymorphicProps } from "../polymorphic";

export type SelectProps = PolymorphicProps<
  "input",
  Omit<InputBaseOwnProps, "rightSection"> & ComboboxSearchState & {
    data: ComboboxData;
    value?: string | null | undefined;
    defaultValue?: string | null | undefined;
    onChange?: ((value: string | null, item: ComboboxItem | null) => void) | undefined;
    /** Deixa digitar para filtrar as opções. */
    searchable?: boolean | undefined;
    /** Botão de limpar quando há valor. */
    clearable?: boolean | undefined;
    /** Escolher a já escolhida tira a escolha. Padrão: true. */
    allowDeselect?: boolean | undefined;
    /** Texto quando a busca não acha nada. Padrão: "Nada encontrado". */
    nothingFoundMessage?: ReactNode;
    /** Quantas opções mostrar no máximo. */
    limit?: number | undefined;
    /** O texto digitado na busca, a cada mudança ("" ao escolher ou sair). Para buscar as opções no servidor. */
    onSearchChange?: ((busca: string) => void) | undefined;
    /** false: as opções já vêm filtradas (do servidor) e o campo não filtra de novo. Padrão: true. */
    filter?: boolean | undefined;
    /** Só leitura: mostra o valor num campo de texto que recebe o foco, sem lista nem botão de limpar. */
    readOnly?: boolean | undefined;
    maxDropdownHeight?: number | string | undefined;
    withCheckIcon?: boolean | undefined;
    /** Como desenhar cada opção na lista (o campo mostra o rótulo). Padrão: o rótulo. */
    renderOption?: ((item: ComboboxItem) => ReactNode) | undefined;
  }
>;

/** Escolhe um valor de uma lista; com searchable, filtra digitando. Setas, Enter e Esc funcionam. */
export function Select(props: SelectProps) {
  const messages = useMessages();
  const {
    data, value, defaultValue, onChange, searchable, clearable, allowDeselect = true, nothingFoundMessage = messages.nothingFound, limit, onSearchChange, filter = true, maxDropdownHeight, withCheckIcon,
    renderOption, loading, loadError, onRetry, disabled, readOnly, onBlur, onClick, onFocus, onKeyDown, ...rest
  } = useComponentProps("Select", {}, props);
  const grupos = useMemo(() => parseComboboxData(data), [data]);
  const itens = useMemo(() => allItems(grupos), [grupos]);
  const vistos = useVistos(itens);
  const [valor, setValor] = useControllableState<string | null>({
    value, defaultValue: defaultValue ?? null, onChange: (v) => onChange?.(v, (v !== null && vistos.get(v)) || null),
  });
  const [busca, setBuscaLocal] = useState<string | null>(null);
  const setBusca = (b: string | null) => {
    setBuscaLocal(b);
    if (b !== busca) onSearchChange?.(b ?? "");
  };
  const [aberto, setAberto] = useState(false);
  const escolhido = valor === null ? undefined : vistos.get(valor);
  const visiveis = filterCombobox(grupos, searchable && filter ? (busca ?? "") : "", limit);
  if (readOnly) {
    return <InputBase {...rest} component="input" disabled={disabled} readOnly value={escolhido?.label ?? ""} onBlur={onBlur} onClick={onClick} onFocus={onFocus} onKeyDown={onKeyDown} />;
  }
  return (
    <Combobox
      opened={aberto && !disabled}
      onOpenedChange={setAberto}
      role={searchable ? "combobox" : "select"}
      maxDropdownHeight={maxDropdownHeight}
      disabled={disabled}
      onOptionSubmit={semRepetir((v) => {
        setValor(allowDeselect && v === valor ? null : v);
        setBusca(null);
        setAberto(false);
      }, onRetry)}
    >
      <Combobox.Target>
        <InputBase
          {...rest}
          component="input"
          disabled={disabled}
          readOnly={!searchable}
          value={busca ?? escolhido?.label ?? ""}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setBusca(e.currentTarget.value);
            setAberto(true);
          }}
          onClick={(e: React.MouseEvent<HTMLInputElement>) => {
            setAberto(!aberto);
            if (searchable) e.currentTarget.select();
            onClick?.(e);
          }}
          onFocus={(e: React.FocusEvent<HTMLInputElement>) => {
            if (searchable) e.currentTarget.select();
            onFocus?.(e);
          }}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            // a primeira tecla troca o nome do escolhido pela busca, em vez de somar; o Safari às vezes desfaz a seleção do foco
            if (searchable && busca === null && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) e.currentTarget.select();
            onKeyDown?.(e);
          }}
          onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
            setBusca(null);
            onBlur?.(e);
          }}
          rightSection={
            clearable && valor !== null ? <CloseButton aria-label={messages.clear} color="text2" onClick={() => setValor(null)} /> : <Icon name="chevron-down" />
          }
          rightSectionPointerEvents={clearable && valor !== null ? "auto" : "none"}
        />
      </Combobox.Target>
      <Combobox.Dropdown>
        <ComboboxOptions grupos={visiveis} escolhidos={valor === null ? [] : [valor]} vazio={nothingFoundMessage} withCheckIcon={withCheckIcon} renderOption={renderOption} loading={loading} loadError={loadError} onRetry={onRetry} />
      </Combobox.Dropdown>
    </Combobox>
  );
}
