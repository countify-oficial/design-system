import { FilterBar, FilterChip, Menu, NativeSelect, SearchInput, Text } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ChangeEvent } from "react";

const meta = { title: "Campos/FilterBar", component: FilterBar } satisfies Meta<typeof FilterBar>;
export default meta;
type Story = StoryObj<typeof meta>;

const opcoes = { Situação: ["Ativa", "Pausada"], Estado: ["Ceará", "Pará"] };

function Lojas({ stacked }: { stacked?: boolean }) {
  const [filtros, setFiltros] = useState<Record<string, string>>({ Situação: "Ativa" });
  const trocar = (nome: string, valor: string) => setFiltros({ ...filtros, [nome]: valor });
  const aplicados = Object.values(filtros).filter(Boolean).length;
  return (
    <>
      <FilterBar
        stacked={stacked}
        search={<SearchInput placeholder="Buscar loja" />}
        count={aplicados}
        onClear={() => setFiltros({})}
        applyLabel="Ver lojas"
        sheet={Object.entries(opcoes).map(([nome, data]) => (
          <NativeSelect
            key={nome}
            label={nome}
            variant="outline"
            data={[{ value: "", label: "Todos" }, ...data.map((d) => ({ value: d, label: d }))]}
            value={filtros[nome] ?? ""}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => trocar(nome, e.currentTarget.value)}
          />
        ))}
      >
        {Object.entries(opcoes).map(([nome, data]) => (
          <Menu key={nome}>
            <Menu.Target><FilterChip active={!!filtros[nome]}>{filtros[nome] ? `${nome} · ${filtros[nome]}` : nome}</FilterChip></Menu.Target>
            <Menu.Dropdown>{data.map((d) => <Menu.Item key={d} onClick={() => trocar(nome, d)}>{d}</Menu.Item>)}</Menu.Dropdown>
          </Menu>
        ))}
      </FilterBar>
      <Text size="sm" color="text2">Abaixo de 600, os filtros vão para a folha.</Text>
    </>
  );
}
export const Padrao: Story = { name: "Busca, filtros e limpar", render: () => <Lojas /> };
export const EmDuasLinhas: Story = { name: "Filtros na segunda linha, sem ações (stacked)", render: () => <Lojas stacked /> };
