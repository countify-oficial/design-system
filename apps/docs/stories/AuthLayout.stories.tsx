import { AuthLayout, Button, PasswordInput, Stack, Text, TextInput, Title } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Layout/AuthLayout", component: AuthLayout, parameters: { layout: "fullscreen" } } satisfies Meta<typeof AuthLayout>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  name: "Entrar: cartão no meio e rodapé com a versão",
  render: () => (
    <AuthLayout logo={<Text weight="bold" color="accent" size="xl">Marca do programa</Text>} footer={<Text size="sm" color="text2">v1.0.0</Text>}>
      <Title order={1} size="screenTitle">Entrar</Title>
      <Stack>
        <TextInput label="E-mail" type="email" variant="outline" />
        <PasswordInput label="Senha" variant="outline" />
        <Button fullWidth size="lg">Entrar</Button>
      </Stack>
    </AuthLayout>
  ),
};
