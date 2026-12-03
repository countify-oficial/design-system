import { ActionIcon, AppShell, Avatar, Badge, Button, Drawer, Group, Icon, NavLink, PageTabs, Stack, Text, Title } from "@countify-oficial/core";
import { Spotlight } from "@countify-oficial/spotlight";
import { useMediaQuery } from "@countify-oficial/hooks";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const meta = { title: "Layout/AppShell", component: AppShell, parameters: { layout: "fullscreen" } } satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

const secoes = [
  { icon: "dashboard", label: "Painel", active: true },
  { icon: "analytics", label: "Análises" },
  { icon: "bell", label: "Avisos", badge: <Badge color="down" variant="filled">3</Badge> },
  { icon: "settings", label: "Ajustes" },
] as const;
const Itens = () => secoes.map((s) => <AppShell.NavItem key={s.label} href={`#${s.label}`} icon={s.icon} label={s.label} active={"active" in s} badge={"badge" in s ? s.badge : undefined} />);

export const Padrao: Story = {
  name: "Mude a largura: abas embaixo (<600), só ícones (600–1279), com nomes (≥1280)",
  render: () => (
    <AppShell>
      <AppShell.Header
        logo={<Text weight="bold" color="accent">countify</Text>}
        end={
          <>
            <Button variant="outline" leftSection={<Icon name="store" size="sm" />} rightSection={<Icon name="chevron-down" size="xs" />}>Lume</Button>
            <Avatar name="Ana Lima" />
          </>
        }
      >
        <Itens />
      </AppShell.Header>
      <AppShell.Main>
        <Title order={1}>Painel</Title>
        <Text color="text2">Hoje, até agora.</Text>
      </AppShell.Main>
      <AppShell.TabBar>
        <Itens />
      </AppShell.TabBar>
    </AppShell>
  ),
};

export const MenuLateral: Story = {
  name: "Menu lateral (a partir de 600; abas embaixo no celular)",
  render: () => (
    <AppShell>
      <AppShell.Sidebar
        logo={<Text weight="bold" color="accent">Marca do programa</Text>}
        end={
          <Group gap="sm">
            <Avatar name="Ana Lima" size="sm" aria-hidden />
            <div>
              <Text size="sm" weight="medium">Ana Lima</Text>
              <Text size="xs" color="text2">Lume</Text>
            </div>
          </Group>
        }
      >
        <Stack gap={1}>
          <NavLink size="sm" href="#compras" label="Compras" leftSection={<Icon name="store" />} />
          <NavLink size="sm" label="Ajustes" leftSection={<Icon name="settings" />} defaultOpened>
            <NavLink size="sm" href="#lojas" label="Lojas" active />
            <NavLink size="sm" href="#usuarios" label="Usuários" />
          </NavLink>
        </Stack>
      </AppShell.Sidebar>
      <AppShell.Main>
        <Title order={1}>Lojas</Title>
        <Text color="text2">O conteúdo da tela.</Text>
      </AppShell.Main>
      <AppShell.TabBar>
        <Itens />
      </AppShell.TabBar>
    </AppShell>
  ),
};

const areas = [
  ["Resultados", "analytics"], ["Vendas", "receipt"], ["Financeiro", "wallet"], ["Pessoas", "users"], ["Produtos", "package"], ["Compras", "basket"],
  ["Fiscal", "file-invoice"], ["Contratos", "file-text"], ["Processos", "route"],
] as const;

function MolduraCompleta() {
  // abaixo de 1280 o menu começa só com ícones; a escolha da pessoa vale mais
  const estreito = useMediaQuery("(max-width: 1279px)");
  const [escolha, setRecolhido] = useState<boolean>();
  const recolhido = escolha ?? estreito;
  const [mais, setMais] = useState(false);
  const [abas, setAbas] = useState(["Lojas", "Usuários", "Contabilistas"]);
  const [favorita, setFavorita] = useState(true);
  return (
    <AppShell>
      <AppShell.Sidebar
        logo={<Text component="span" weight="bold" color="accent">{recolhido ? "M" : "Marca do programa"}</Text>}
        collapsed={recolhido}
        onCollapsedChange={setRecolhido}
        end={<Avatar name="Ana Lima" size="sm" />}
      >
        <Stack gap={1}>
          <NavLink size="sm" href="#inicio" label="Início" leftSection={<Icon name="dashboard" />} />
          <NavLink size="sm" label="Ajustes" leftSection={<Icon name="settings" />} active={recolhido} defaultOpened>
            <NavLink size="sm" href="#lojas" label="Lojas" active />
            <NavLink size="sm" href="#usuarios" label="Usuários" />
          </NavLink>
          {areas.map(([nome, icone]) => <NavLink key={nome} size="sm" href={`#${nome}`} label={nome} leftSection={<Icon name={icone} />} />)}
        </Stack>
      </AppShell.Sidebar>
      <AppShell.Body>
        <AppShell.Topbar
          end={
            <>
              <ActionIcon aria-label="Favorita" aria-pressed={favorita} color={favorita ? "accent" : "text"} onClick={() => setFavorita(!favorita)}>
                <Icon name="star" variant={favorita ? "filled" : "outline"} />
              </ActionIcon>
              <ActionIcon aria-label="Avisos"><Icon name="bell" /></ActionIcon>
            </>
          }
          tabs={
            <PageTabs>
              {abas.map((a, i) => <PageTabs.Tab key={a} href={`#${a}`} label={a} icon="store" active={i === 0} onClose={() => setAbas(abas.filter((x) => x !== a))} />)}
            </PageTabs>
          }
        >
          <Spotlight.Trigger label="Buscar tela" />
          <Spotlight actions={[{ id: "lojas", label: "Lojas" }]} />
        </AppShell.Topbar>
        <AppShell.Main>
          <Title order={1}>Lojas</Title>
          <Text color="text2">O conteúdo da tela.</Text>
        </AppShell.Main>
      </AppShell.Body>
      <AppShell.TabBar>
        <AppShell.NavItem href="#inicio" icon="dashboard" label="Início" active />
        <AppShell.NavItem href="#avisos" icon="bell" label="Avisos" />
        <AppShell.NavItem component="button" icon="menu" label="Mais" aria-haspopup="dialog" onClick={() => setMais(true)} />
      </AppShell.TabBar>
      <Drawer opened={mais} onClose={() => setMais(false)} title="Mais">
        <Group><Spotlight.Trigger label="Buscar tela" shortcut={null} /></Group>
        <Stack gap={1} component="nav" aria-label="Telas abertas e áreas">
          <Text size="xs" color="text2">Telas abertas</Text>
          {abas.map((a) => <NavLink key={a} size="sm" href={`#${a}`} label={a} onClick={() => setMais(false)} />)}
          <Text size="xs" color="text2">Áreas</Text>
          {areas.map(([nome, icone]) => <NavLink key={nome} size="sm" href={`#${nome}`} label={nome} leftSection={<Icon name={icone} />} onClick={() => setMais(false)} />)}
        </Stack>
      </Drawer>
    </AppShell>
  );
}

export const Completa: Story = { name: "Menu que recolhe, barra de cima e telas abertas", render: () => <MolduraCompleta /> };
