import { useControllableState } from "@countify-oficial/hooks";
import { allItems, filterCombobox, parseComboboxData, useComponentProps, useMessages, type ComboboxData } from "@countify-oficial/provider";
import { useMemo, useState, type ComponentPropsWithRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { CloseButton } from "../CloseButton/CloseButton";
import { Combobox } from "../Combobox/Combobox";
import { ComboboxOptions } from "../Combobox/Options";
import { useVistos } from "../Combobox/vistos";
import { Icon } from "../Icon/Icon";
import { Pill } from "../Pill/Pill";
import { PillsInput, type PillsInputProps } from "../PillsInput/PillsInput";

export interface MultiSelectProps extends Omit<PillsInputProps, "onChange" | "defaultValue" | "rightSection" | "children"> {
  data: ComboboxData;
  value?: string[] | undefined;
  defaultValue?: string[] | undefined;
  onChange?: ((value: string[]) => void) | undefined;
  /** Deixa digitar para filtrar. Padrão: true. */
  searchable?: boolean | undefined;
  clearable?: boolean | undefined;
  /** No máximo quantos. */
  maxValues?: number | undefined;
  /** Tira da lista as já escolhidas. */
  hidePickedOptions?: boolean | undefined;
  nothingFoundMessage?: ReactNode;
  placeholder?: string | undefined;
  limit?: number | undefined;
  /** O texto digitado na busca, a cada mudança ("" ao escolher). Para buscar as opções no servidor. */
  onSearchChange?: ((busca: string) => void) | undefined;
  /** false: as opções já vêm filtradas (do servidor) e o campo não filtra de novo. Padrão: true. */
  filter?: boolean | undefined;
  maxDropdownHeight?: number | string | undefined;
  /** Props do campo de texto. */
  inputProps?: ComponentPropsWithRef<"input"> | undefined;
}

/** Escolhe vários valores de uma lista; cada um vira uma etiqueta. Backspace no campo vazio tira a última. */
export function MultiSelect(props: MultiSelectProps) {
  const messages = useMessages();
  const {
    data, value, defaultValue, onChange, searchable = true, clearable, maxValues, hidePickedOptions, nothingFoundMessage = messages.nothingFound, placeholder, limit,
    onSearchChange, filter = true, maxDropdownHeight, inputProps, disabled, onClick, ...rest
  } = useComponentProps("MultiSelect", {}, props);
  const grupos = useMemo(() => parseComboboxData(data), [data]);
  const itens = useMemo(() => allItems(grupos), [grupos]);
  const [valores, setValores] = useControllableState<string[]>({ value, defaultValue: defaultValue ?? [], onChange });
  const vistos = useVistos(itens);
  const [busca, setBuscaLocal] = useState("");
  const setBusca = (b: string) => {
    setBuscaLocal(b);
    if (b !== busca) onSearchChange?.(b);
  };
  const [aberto, setAberto] = useState(false);
  const escolher = (v: string) => {
    if (valores.includes(v)) setValores(valores.filter((x) => x !== v));
    else if (maxValues === undefined || valores.length < maxValues) setValores([...valores, v]);
    setBusca("");
  };
  const base = hidePickedOptions ? grupos.map((g) => ({ ...g, items: g.items.filter((i) => !valores.includes(i.value)) })) : grupos;
  const visiveis = filterCombobox(base, searchable && filter ? busca : "", limit);
  return (
    <Combobox opened={aberto && !disabled} onOpenedChange={setAberto} maxDropdownHeight={maxDropdownHeight} disabled={disabled} onOptionSubmit={escolher}>
      <Combobox.Anchor>
        <PillsInput
          {...rest}
          disabled={disabled}
          onClick={(e: MouseEvent<HTMLDivElement>) => {
            setAberto(true);
            onClick?.(e);
          }}
          rightSection={clearable && valores.length > 0 ? <CloseButton aria-label={messages.clear} color="text2" onClick={() => setValores([])} /> : <Icon name="chevron-down" />}
        >
          {valores.map((v) => (
            <Pill key={v} withRemoveButton disabled={disabled} onRemove={() => setValores(valores.filter((x) => x !== v))}>{vistos.get(v)?.label ?? v}</Pill>
          ))}
          <Combobox.Target>
            <PillsInput.Field
              {...inputProps}
              value={busca}
              readOnly={!searchable}
              placeholder={valores.length === 0 ? placeholder : undefined}
              onChange={(e) => {
                setBusca(e.currentTarget.value);
                setAberto(true);
                inputProps?.onChange?.(e);
              }}
              onFocus={(e) => {
                setAberto(true);
                inputProps?.onFocus?.(e);
              }}
              onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Backspace" && busca === "" && valores.length > 0) setValores(valores.slice(0, -1));
                inputProps?.onKeyDown?.(e);
              }}
            />
          </Combobox.Target>
        </PillsInput>
      </Combobox.Anchor>
      <Combobox.Dropdown>
        <ComboboxOptions grupos={visiveis} escolhidos={valores} vazio={nothingFoundMessage} />
      </Combobox.Dropdown>
    </Combobox>
  );
}
