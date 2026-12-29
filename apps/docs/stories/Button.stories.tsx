import { Button, Group, Icon, Kbd, Menu, Stack, Text, type ButtonColor, type ButtonVariant } from "@countify-oficial/core";
import type { Size } from "@countify-oficial/tokens";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";

const meta = {
  title: "Botões/Button",
  component: Button,
  args: { children: "Salvar", onClick: fn() },
  parameters: { docs: { description: { component: "Principal: um por tela. Excluir: cor de queda e confirmação. Tracejado: adicionar. Link: ação com cara de link. Button.Group: botões encostados." } } },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

const variantes: ButtonVariant[] = ["filled", "outline", "subtle", "dashed", "link"];
const cores: ButtonColor[] = ["accent", "down", "up", "warn"];
const tamanhos: Size[] = ["xs", "sm", "md", "lg", "xl"];

export const Padrao: Story = { name: "Padrão (md no celular, sm a partir de 768)" };

export const DaIdentidade: Story = {
  name: "Os quatro da identidade",
  render: () => (
    <Stack style={{ maxWidth: "var(--cf-side-panel-width)" }}>
      <Button fullWidth>Salvar</Button>
      <Button fullWidth variant="outline">Cancelar</Button>
      <Button fullWidth variant="subtle" color="down">Excluir análise</Button>
      <Button fullWidth variant="dashed" leftSection={<Icon name="plus" size="sm" />}>Adicionar bloco</Button>
    </Stack>
  ),
};

export const VariantesECores: Story = {
  name: "Variantes × cores",
  render: (args) => (
    <Stack>
      {variantes.map((v) => (
        <Group key={v}>
          <Text component="span" size="sm" color="text2" style={{ width: "calc(var(--cf-list-row-height) * 1.2)" }}>{v}</Text>
          {cores.map((c) => <Button key={c} {...args} variant={v} color={c}>{c}</Button>)}
        </Group>
      ))}
    </Stack>
  ),
};

export const Tamanhos: Story = { render: (args) => <Group>{tamanhos.map((s) => <Button key={s} {...args} size={s}>{s}</Button>)}</Group> };

export const Estados: Story = {
  render: (args) => (
    <Group>
      <Button {...args}>Normal</Button>
      <Button {...args} disabled>Desativado</Button>
      <Button {...args} loading>Salvando</Button>
      <Button {...args} variant="outline" loading>Carregando</Button>
    </Group>
  ),
};

function Salvar() {
  const [salvando, setSalvando] = useState(false);
  return (
    <Button
      loading={salvando}
      onClick={() => {
        setSalvando(true);
        setTimeout(() => setSalvando(false), 2000);
      }}
    >
      Salvar
    </Button>
  );
}
export const SalvarCarregando: Story = { name: "Salvar carregando: o foco fica no botão", render: () => <Salvar /> };

export const ComIcones: Story = {
  name: "Com ícones (seções)",
  render: (args) => (
    <Group>
      <Button {...args} leftSection={<Icon name="download" size="sm" />}>Baixar</Button>
      <Button {...args} variant="outline" rightSection={<Icon name="chevron-right" size="sm" />}>Continuar</Button>
    </Group>
  ),
};

export const ComoLink: Story = { name: "Como link", args: { component: "a", href: "#analises", variant: "subtle", children: "Ver análises" } };

export const VarianteLink: Story = {
  name: "Variante link",
  render: (args) => (
    <Group>
      <Button {...args} variant="link">Esqueci a senha</Button>
      <Button {...args} variant="link" rightSection={<Icon name="chevron-right" size="sm" />}>Ver todas as lojas</Button>
      <Button {...args} variant="link" color="down">Remover filtro</Button>
      <Button {...args} variant="link" disabled>Desativado</Button>
    </Group>
  ),
};

export const Grupo: Story = {
  name: "Button.Group (horizontal)",
  render: (args) => (
    <Stack align="flex-start">
      <Button.Group aria-label="Navegar no calendário">
        <Button {...args} variant="outline" aria-label="Mês anterior"><Icon name="back" size="sm" /></Button>
        <Button {...args} variant="outline">Hoje</Button>
        <Button {...args} variant="outline" aria-label="Próximo mês"><Icon name="chevron-right" size="sm" /></Button>
      </Button.Group>
      <Button.Group aria-label="Salvar">
        <Button {...args}>Salvar</Button>
        <Button {...args} aria-label="Mais opções de salvar"><Icon name="chevron-down" size="sm" /></Button>
      </Button.Group>
    </Stack>
  ),
};

export const Dividido: Story = {
  name: "Botão dividido (Button.Group + Menu)",
  parameters: {
    docs: {
      description: {
        story:
          "Use quando há uma ação principal e variações dela que se repetem (cadastro em sequência: “Salvar e novo”); o botão faz a principal e a seta abre o Menu com as variações, nunca com ações de outro assunto.",
      },
    },
  },
  render: (args) => (
    <Button.Group aria-label="Salvar">
      <Button {...args}>Salvar</Button>
      <Menu position="bottom-end">
        <Menu.Target>
          <Button {...args} aria-label="Mais opções de salvar"><Icon name="chevron-down" size="sm" /></Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item rightSection={<Group component="span" gap={1}><Kbd>Ctrl</Kbd><Kbd>Enter</Kbd></Group>}>Salvar e novo</Menu.Item>
          <Menu.Item>Salvar e fechar</Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Button.Group>
  ),
};

export const GrupoVertical: Story = {
  name: "Button.Group (vertical)",
  render: (args) => (
    <Button.Group aria-label="Exportar" orientation="vertical">
      <Button {...args} variant="outline" leftSection={<Icon name="download" size="sm" />}>Planilha</Button>
      <Button {...args} variant="outline" leftSection={<Icon name="download" size="sm" />}>PDF</Button>
      <Button {...args} variant="outline" leftSection={<Icon name="printer" size="sm" />}>Imprimir</Button>
    </Button.Group>
  ),
};
