import { FilterBar, FilterSelect, SearchInput } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const meta = { title: "Campos/FilterSelect", component: FilterSelect } satisfies Meta<typeof FilterSelect>;
export default meta;
type Story = StoryObj;

const estados = ["Acre", "Alagoas", "Amapá", "Amazonas", "Bahia", "Ceará", "Distrito Federal", "Espírito Santo", "Goiás", "Maranhão", "Mato Grosso", "Pará", "Paraíba", "Pernambuco"];

function Filtros() {
  const [situacao, setSituacao] = useState<string | null>("ativa");
  const [estado, setEstado] = useState<string | null>(null);
  return (
    <FilterBar
      search={<SearchInput placeholder="Buscar loja" />}
      count={[situacao, estado].filter(Boolean).length}
      onClear={() => {
        setSituacao(null);
        setEstado(null);
      }}
      applyLabel="Ver lojas"
    >
      <FilterSelect label="Situação" allLabel="Todas" data={[{ value: "ativa", label: "Ativa" }, { value: "pausada", label: "Pausada" }]} value={situacao} onChange={setSituacao} />
      <FilterSelect label="Estado" data={estados} value={estado} onChange={setEstado} />
    </FilterBar>
  );
}
export const NaBarra: Story = { name: "Na FilterBar: menu com poucas opções, busca com muitas; abaixo de 600, campos na folha", render: () => <Filtros /> };

function NoServidor() {
  const [valor, setValor] = useState<string | null>("77");
  const [falhou, setFalhou] = useState(true);
  return (
    <FilterSelect
      label="Fornecedor"
      data={falhou ? [] : [{ value: "77", label: "Moda Sul" }, { value: "78", label: "Têxtil Norte" }]}
      valueLabel={valor === "77" ? "Moda Sul" : undefined}
      value={valor}
      onChange={setValor}
      onSearchChange={() => undefined}
      filter={false}
      loadError={falhou}
      onRetry={() => setFalhou(false)}
    />
  );
}
export const DoServidor: Story = { name: "Opções do servidor: a busca falhou, com 'Tentar de novo'", render: () => <NoServidor /> };
