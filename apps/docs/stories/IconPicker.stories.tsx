import { IconPicker } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Combobox/IconPicker",
  component: IconPicker,
  args: { label: "Ícone", placeholder: "Busque pelo nome (em inglês)" },
  decorators: [(S) => <div style={{ maxWidth: "var(--cf-side-panel-width)" }}><S /></div>],
} satisfies Meta<typeof IconPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { args: { defaultValue: "store" } };
export const DoTabler: Story = { name: "Um do Tabler", args: { defaultValue: "layout-list", description: "Os da Countify vêm primeiro; depois, todos os do Tabler." } };
