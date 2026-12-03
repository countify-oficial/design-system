import { AppShell, Button, FormFooter, PageHeader, SimpleGrid, Stack, TextInput } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Campos/FormFooter", component: FormFooter, parameters: { layout: "fullscreen" } } satisfies Meta<typeof FormFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  name: "Presa embaixo, dentro do AppShell",
  render: () => (
    <AppShell>
      <AppShell.Main>
        <Stack component="form">
          <PageHeader title="Lume Jardins" />
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            {Array.from({ length: 24 }, (_, i) => <TextInput key={i} label={`Campo ${i + 1}`} variant="outline" />)}
          </SimpleGrid>
          <FormFooter>
            <Button variant="outline" size="sm">Descartar</Button>
            <Button size="sm">Salvar</Button>
          </FormFooter>
        </Stack>
      </AppShell.Main>
      <AppShell.TabBar>
        <AppShell.NavItem href="#lojas" icon="store" label="Lojas" active />
        <AppShell.NavItem href="#avisos" icon="bell" label="Avisos" />
      </AppShell.TabBar>
    </AppShell>
  ),
};
