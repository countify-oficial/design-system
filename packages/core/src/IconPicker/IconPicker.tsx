import { useControllableState } from "@countify-oficial/hooks";
import { useComponentProps } from "@countify-oficial/provider";
import { icons } from "@countify-oficial/tokens";
import { useEffect, useMemo, useState } from "react";
import { Group } from "../Group/Group";
import { Icon, type IconProps } from "../Icon/Icon";
import { Select, type SelectProps } from "../Select/Select";

export type IconPickerProps = Omit<SelectProps, "data" | "searchable" | "renderOption" | "leftSection"> & {
  /** Rótulo do grupo dos ícones da Countify. Padrão: "Countify". */
  countifyLabel?: string | undefined;
};

const countify = Object.keys(icons);

/**
 * Escolhe um ícone pelo nome, com busca: primeiro os da Countify, depois todos os do Tabler (a lista deles só baixa
 * quando o campo aparece). O valor é o nome que o Icon aceita.
 */
export function IconPicker(props: IconPickerProps) {
  const { countifyLabel = "Countify", value, defaultValue, onChange, limit = 60, ...rest } = useComponentProps("IconPicker", {}, props);
  const [valor, setValor] = useControllableState<string | null>({ value, defaultValue: defaultValue ?? null, onChange: (v) => onChange?.(v, v === null ? null : { value: v, label: v }) });
  const [tabler, setTabler] = useState<string[]>([]);
  useEffect(() => {
    let montado = true;
    void import("@countify-oficial/icons-tabler").then(
      (m) => {
        if (montado) setTabler(Object.keys(m.outline).filter((n) => !Object.hasOwn(icons, n)));
      },
      () => undefined,
    );
    return () => {
      montado = false;
    };
  }, []);
  // o escolhido entra na lista mesmo antes do Tabler chegar, para o campo mostrar o nome
  const data = useMemo(() => {
    const extra = valor !== null && !countify.includes(valor) && !tabler.includes(valor) ? [valor] : [];
    return [
      { group: countifyLabel, items: countify },
      { group: "Tabler", items: [...extra, ...tabler] },
    ];
  }, [countifyLabel, tabler, valor]);
  const nome = valor as IconProps["name"] | null;
  return (
    <Select
      {...rest}
      data={data}
      searchable
      limit={limit}
      value={valor}
      onChange={(v) => setValor(v)}
      leftSection={nome ? <Icon name={nome} size="sm" /> : undefined}
      renderOption={(item) => (
        <Group gap="sm" wrap={false}>
          <Icon name={item.value as IconProps["name"]} size="sm" />
          {item.label}
        </Group>
      )}
    />
  );
}
