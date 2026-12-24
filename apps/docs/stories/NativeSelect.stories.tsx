import { Group, NativeSelect, TextInput } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Campos/NativeSelect",
  component: NativeSelect,
  args: { label: "Cidade", placeholder: "Escolha a cidade", defaultValue: "", data: ["Fortaleza", "Sobral", { value: "crato", label: "Crato (sem lojas)", disabled: true }] },
} satisfies Meta<typeof NativeSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const ComErro: Story = { args: { error: "Escolha uma cidade" } };
/** Ao lado de outro campo, cada lista tem a largura do que está escrito nela, também com `referenceScreen`. */
export const NoGrupo: Story = {
  render: () => (
    <Group>
      <NativeSelect label="UF" data={["CE", "BA"]} />
      <NativeSelect label="Loja" data={["Loja do Shopping da Avenida Beira-Mar, em Fortaleza"]} />
      <TextInput label="Cidade" />
    </Group>
  ),
};
export const Desativado: Story = { args: { disabled: true } };
