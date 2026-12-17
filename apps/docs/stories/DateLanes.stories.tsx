import { addDays, DateLanes, type DateLane } from "@countify-oficial/dates";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const hoje = new Date();
const dia = (n: number) => addDays(hoje, n);
const raias: DateLane[] = [
  {
    id: "preco",
    label: "Preço",
    bars: [
      { id: 1, start: null, end: dia(5), title: "12,99" },
      { id: 2, start: dia(6), end: null, title: "13,49 se aprovado", color: "warn", variant: "dashed" },
    ],
  },
  { id: "promocao", label: "Promoção", bars: [{ id: 1, start: hoje, end: dia(10), title: "10,99 · −15%", color: "up", variant: "outline" }] },
  {
    id: "mudancas",
    label: "Mudanças",
    marks: [
      { id: 1, date: dia(-3), title: "12,99 · Sistema" },
      { id: 2, date: hoje, title: "Promoção · Ana Souza" },
      { id: 3, date: hoje, title: "Rosa 13,99 · Sistema" },
      { id: 4, date: dia(6), title: "Pedido 13,49 · Ana Souza", color: "warn" },
    ],
  },
];

const meta = {
  title: "Extensões/DateLanes",
  component: DateLanes,
  args: { lanes: raias, start: dia(-4), days: 22 },
  parameters: {
    docs: {
      description: {
        component:
          "Raias sobre os dias: cada raia tem nome e mostra períodos em barras (claras, com contorno ou tracejadas para o que ainda não vale) ou acontecimentos em pontos, com o texto embaixo quando há folga e na dica quando não há. A linha \"Hoje\" atravessa as raias e as setas trocam o período. No celular, o nome fica em cima da faixa.",
      },
    },
  },
} satisfies Meta<typeof DateLanes>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  name: "Preço, promoção e mudanças",
  render: function Raias(args) {
    const [inicio, setInicio] = useState(args.start);
    return <DateLanes {...args} start={inicio} onStartChange={setInicio} />;
  },
};
export const SemSetas: Story = { name: "Sem setas e sem hoje", args: { today: null, title: "Promoções de dezembro" } };
export const Estreito: Story = { name: "Numa coluna estreita", decorators: [(S) => <div style={{ maxWidth: 360 }}><S /></div>] };
