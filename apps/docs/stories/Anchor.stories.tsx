import { Anchor, Stack, Text } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Tipografia/Anchor", component: Anchor, args: { href: "#analises", children: "ver análises" } } satisfies Meta<typeof Anchor>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoTexto: Story = { name: "No texto", render: (a) => <Text>Para comparar períodos, <Anchor {...a} />.</Text> };
export const Sublinhado: Story = {
  parameters: { docs: { description: { story: "No texto, sempre sublinhado (padrão), como no Primer: o link não depende só da cor. Na navegação (menu, abas, caminho, botão com cara de link), hover ou never." } } },
  render: (a) => <Stack><Anchor {...a} underline="always">sempre (padrão)</Anchor><Anchor {...a} underline="hover">hover</Anchor><Anchor {...a} underline="never">nunca</Anchor></Stack>,
};
export const ComoBotao: Story = {
  name: "Como botão (component=\"button\")",
  render: () => <Text>Sem conta? <Anchor component="button" type="button" onClick={() => undefined}>Criar conta</Anchor> ou <Anchor href="#entrar">entrar</Anchor>.</Text>,
};
