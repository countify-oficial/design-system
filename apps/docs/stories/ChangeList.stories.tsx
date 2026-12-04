import { ChangeList } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Dados/ChangeList", component: ChangeList } satisfies Meta<typeof ChangeList>;
export default meta;
type Story = StoryObj<typeof meta>;

const historico = (
  <ChangeList>
    <ChangeList.Entry
      author="Ana Lima"
      date={new Date(2026, 11, 3, 14, 20)}
      subject="Caneca de porcelana"
      changes={[
        { field: "Preço de venda", before: "R$ 39,90", after: "R$ 44,90" },
        { field: "NCM", before: "6912.00.00", after: "6911.10.10" },
        { field: "Situação", before: "Ativo", after: "Inativo" },
      ]}
    />
    <ChangeList.Entry
      author="Carla Souza"
      date={new Date(2026, 11, 1, 11, 42)}
      subject="Caneca de porcelana"
      changes={[
        { field: "Descrição", before: "Caneca branca 300 ml", after: "Caneca de porcelana branca 300 ml, própria para micro-ondas e lava-louças, embalagem individual" },
        { field: "Código de barras", before: "", after: "7891234567895" },
      ]}
    />
    <ChangeList.Entry
      author="Bruno Reis"
      title="Bruno Reis criou o cadastro"
      date={new Date(2026, 10, 28, 9, 5)}
      defaultOpened={false}
      changes={[
        { field: "Nome", after: "Caneca de porcelana" },
        { field: "Preço de venda", after: "R$ 39,90" },
        { field: "Situação", after: "Ativo" },
      ]}
    />
  </ChangeList>
);

export const Historico: Story = {
  name: "Histórico do produto",
  render: () => historico,
};

export const Estreito: Story = {
  name: "Espaço estreito (pares empilhados)",
  render: () => <div style={{ maxWidth: "var(--cf-side-panel-width)" }}>{historico}</div>,
};

export const Recolhidas: Story = {
  name: "Todas recolhidas",
  render: () => (
    <ChangeList>
      <ChangeList.Entry author="Ana Lima" date={new Date(2026, 11, 3, 14, 20)} subject="Caneca de porcelana" defaultOpened={false} changes={[{ field: "Preço de venda", before: "R$ 39,90", after: "R$ 44,90" }]} />
      <ChangeList.Entry author="Bruno Reis" title="Bruno Reis criou o cadastro" date={new Date(2026, 10, 28, 9, 5)} defaultOpened={false} changes={[{ field: "Nome", after: "Caneca de porcelana" }]} />
    </ChangeList>
  ),
};
