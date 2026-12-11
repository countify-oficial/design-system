import { Button, Card, Checkbox, Group, PageHeader, Paper, Select, SimpleGrid, Stack, Text, TextInput, Title } from "@countify-oficial/core";
import type { Size } from "@countify-oficial/tokens";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Feedback/Paper e Card", component: Paper, args: { children: "Conteúdo" } } satisfies Meta<typeof Paper>;
export default meta;
type Story = StoryObj<typeof meta>;

const caixa = { padding: "var(--cf-space-4)", width: "calc(var(--cf-side-panel-width) / 2)" };

export const Elevacao: Story = {
  name: "Paper: elevação (shadow)",
  render: () => <Group gap="lg">{(["xs", "md", "lg", "xl"] as Size[]).map((s) => <Paper key={s} shadow={s} style={caixa}>shadow {s}</Paper>)}<Paper withBorder style={caixa}>withBorder</Paper></Group>,
};

export const Cartao: Story = {
  name: "Card com seção",
  render: () => (
    <Card style={{ width: "var(--cf-side-panel-width)" }}>
      <Card.Section withBorder style={{ padding: "var(--cf-space-4)", background: "var(--cf-color-accent-tint)" }}><Text color="accent" weight="medium">Seção que encosta nas bordas</Text></Card.Section>
      <Text weight="medium">Lume Jardins</Text>
      <Text size="sm" color="text2">Fortaleza · 1.102 entradas hoje</Text>
    </Card>
  ),
};

export const Ficha: Story = {
  name: "Ficha: cabeçalho, cartões e campos",
  render: () => (
    <Stack gap="lg" style={{ maxWidth: "var(--cf-content-width-md)" }}>
      <PageHeader title="Lume Jardins"><Button>Salvar</Button></PageHeader>
      <Stack>
        <Card>
          <Title order={2}>Dados da loja</Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput variant="outline" label="Nome" defaultValue="Lume Jardins" withAsterisk />
            <TextInput variant="outline" label="CNPJ" placeholder="00.000.000/0000-00" />
            <Select variant="outline" label="Cidade" data={["Fortaleza", "Recife", "Salvador"]} defaultValue="Fortaleza" />
            <TextInput variant="outline" label="Telefone" error="Telefone incompleto" defaultValue="(85) 3333" />
          </SimpleGrid>
          <Checkbox label="Loja aberta aos domingos" defaultChecked />
        </Card>
        <Card>
          <Title order={2}>Endereço</Title>
          <TextInput variant="outline" label="Rua" description="Como aparece na nota fiscal" />
        </Card>
      </Stack>
    </Stack>
  ),
};
