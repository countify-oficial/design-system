import { ActionList, Badge, Button, Card, Icon, ThemeIcon } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Dados/ActionList", component: ActionList } satisfies Meta<typeof ActionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
  name: "Para resolver: ícone, texto e ações",
  render: () => (
    <Card padding="xs" gap="xs">
      <ActionList>
        <ActionList.Item icon={<ThemeIcon color="warn"><Icon name="file-invoice" /></ThemeIcon>} title="Nota de entrada sem conferência" description="Lume Jardins · desde ontem">
          <Badge color="warn">Vencido</Badge>
          <Button size="sm" variant="outline">Abrir</Button>
        </ActionList.Item>
        <ActionList.Item icon={<ThemeIcon><Icon name="table" /></ThemeIcon>} title="Empresa sem contabilista" description="Escolha quem assina a contabilidade">
          <Button size="sm" variant="outline">Abrir</Button>
        </ActionList.Item>
      </ActionList>
    </Card>
  ),
};
