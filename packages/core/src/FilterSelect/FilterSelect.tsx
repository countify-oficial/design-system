import { allItems, parseComboboxData, useComponentProps, useMessages, type ComboboxData } from "@countify-oficial/provider";
import { useContext, useState } from "react";
import type { ComboboxSearchState } from "../Combobox/Options";
import { FilterChip } from "../FilterChip/FilterChip";
import { NaFolha } from "../FilterBar/FilterBar";
import { Menu } from "../Menu/Menu";
import { Popover } from "../Popover/Popover";
import { Select } from "../Select/Select";

/** Com mais opções que isto, o filtro abre com busca. */
const MUITAS = 12;

export interface FilterSelectProps extends ComboboxSearchState {
  /** O nome do filtro ("Situação"): o chip mostra "Situação · Ativa". */
  label: string;
  data: ComboboxData;
  /** A opção escolhida; null não filtra. */
  value: string | null;
  onChange: (value: string | null) => void;
  /** A opção que não filtra. Padrão: "Todos" do provider; no feminino, passe "Todas". */
  allLabel?: string | undefined;
  /** O nome da escolhida, quando ela pode não estar em `data` (a busca é no servidor). Padrão: o rótulo dela em `data`. */
  valueLabel?: string | undefined;
  /** Abre um campo com busca, e não um menu. Padrão: com mais de 12 opções, ou com onSearchChange. */
  searchable?: boolean | undefined;
  /** O texto digitado na busca, para buscar as opções no servidor (com `filter={false}`). */
  onSearchChange?: ((busca: string) => void) | undefined;
  /** false: as opções já vêm filtradas do servidor. Padrão: true. */
  filter?: boolean | undefined;
  disabled?: boolean | undefined;
}

/** Filtro de uma escolha para a FilterBar: um chip que abre as opções; na folha da tela estreita, vira um Select com rótulo. */
export function FilterSelect(props: FilterSelectProps) {
  const messages = useMessages();
  const { label, data, value, onChange, allLabel = messages.all, valueLabel, onSearchChange, searchable, filter, loading, loadError, onRetry, disabled } = useComponentProps("FilterSelect", {}, props);
  const naFolha = useContext(NaFolha);
  const [aberto, setAberto] = useState(false);
  const itens = allItems(parseComboboxData(data));
  const nome = value === null ? undefined : (valueLabel ?? itens.find((i) => i.value === value)?.label);
  const comBusca = searchable ?? (onSearchChange !== undefined || itens.length > MUITAS);
  const campo = (
    <Select
      label={label}
      data={data}
      value={value}
      onChange={(v) => {
        onChange(v);
        setAberto(false);
      }}
      placeholder={nome ?? allLabel}
      variant="outline"
      searchable={comBusca}
      clearable
      onSearchChange={onSearchChange}
      filter={filter}
      loading={loading}
      loadError={loadError}
      onRetry={onRetry}
      disabled={disabled}
    />
  );
  if (naFolha) return campo;
  const chip = <FilterChip active={value !== null} disabled={disabled}>{nome === undefined ? label : `${label} · ${nome}`}</FilterChip>;
  if (comBusca) {
    return (
      <Popover opened={aberto} onChange={setAberto}>
        <Popover.Target>{chip}</Popover.Target>
        <Popover.Dropdown aria-label={label}>{campo}</Popover.Dropdown>
      </Popover>
    );
  }
  return (
    <Menu>
      <Menu.Target>{chip}</Menu.Target>
      <Menu.Dropdown>
        <Menu.RadioGroup value={value ?? ""} onChange={(v) => onChange(v === "" ? null : v)}>
          <Menu.RadioItem value="">{allLabel}</Menu.RadioItem>
          {itens.map((i) => <Menu.RadioItem key={i.value} value={i.value} disabled={i.disabled}>{i.label}</Menu.RadioItem>)}
        </Menu.RadioGroup>
      </Menu.Dropdown>
    </Menu>
  );
}
