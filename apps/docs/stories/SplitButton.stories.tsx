import { Button, Icon, Menu, SplitButton } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const outras = (
  <>
    <Menu.Item>Recusar</Menu.Item>
    <Menu.Divider />
    <Menu.Item>Baixar o arquivo</Menu.Item>
  </>
);
const meta = { title: "Botões/SplitButton", component: SplitButton, args: { "aria-label": "Responder", menuLabel: "Outras respostas", menu: outras, children: <Button>Confirmar</Button> } } satisfies Meta<typeof SplitButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { name: "A ação mais comum e o ⋯ com as outras" };
export const ComIcone: Story = { name: "Com ícone", args: { children: <Button leftSection={<Icon name="upload" />}>Importar</Button> } };
export const NaBarraDeBaixo: Story = { name: "O menu para cima, numa barra embaixo (position)", args: { position: "top-end" } };
