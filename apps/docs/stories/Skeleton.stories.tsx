import { Button, Group, Paper, Skeleton, SkeletonLoader, Stack, Text } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";

const meta = {
  title: "Feedback/Skeleton",
  component: Skeleton,
  parameters: { docs: { description: { component: "Carregando: blocos cinza do tamanho do conteúdo, sem girador (X-DocEstados). O SkeletonLoader traz as formas prontas." } } },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Bloco: Story = { name: "Skeleton (um bloco)", args: { width: 140, height: 32 } };
export const Formas: Story = { name: "Skeleton: círculo e linhas", render: () => <Group><Skeleton circle height={40} /><Stack gap="xs" style={{ flex: 1 }}><Skeleton width="60%" /><Skeleton width="40%" /></Stack></Group> };
export const SemPulsar: Story = { name: "Sem pulsar", args: { animate: false, width: 140, height: 32 } };

// as formas aparecem na hora (delay={0}) para a vitrine; no app, o padrão espera 1 s
export const LoaderTexto: Story = { name: "SkeletonLoader: texto", render: () => <SkeletonLoader delay={0} /> };
export const LoaderNumeros: Story = { name: "SkeletonLoader: cartões de número", render: () => <SkeletonLoader delay={0} variant="stat" count={2} cols={2} /> };
export const LoaderLista: Story = { name: "SkeletonLoader: lista", render: () => <SkeletonLoader delay={0} variant="list" /> };
export const LoaderFicha: Story = { name: "SkeletonLoader: ficha", render: () => <SkeletonLoader delay={0} variant="form" count={6} cols={{ base: 1, sm: 2 }} /> };
export const LoaderTabela: Story = { name: "SkeletonLoader: tabela", render: () => <SkeletonLoader delay={0} variant="table" count={5} columns={4} /> };
export const LoaderCartao: Story = { name: "SkeletonLoader: cartão", render: () => <SkeletonLoader delay={0} variant="card" count={3} cols={{ base: 1, sm: 3 }} /> };

function Chegando() {
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setPronto(true), 2500);
    return () => clearTimeout(t);
  }, []);
  return pronto ? <Stack gap="xs"><Text weight="bold" size="xl">1.284</Text><Text size="sm" color="up">+8% vs. qua.</Text></Stack> : <SkeletonLoader count={2} />;
}
export const ConteudoChegando: Story = { name: "O conteúdo chega (2,5 s)", render: () => <Chegando /> };

function Espera() {
  const [pedido, setPedido] = useState({ vez: 0, demora: 0 });
  const [pronto, setPronto] = useState(true);
  const carregar = (demora: number) => {
    setPronto(false);
    setPedido((p) => ({ vez: p.vez + 1, demora }));
  };
  useEffect(() => {
    const t = setTimeout(() => setPronto(true), pedido.demora);
    return () => clearTimeout(t);
  }, [pedido]);
  return (
    <Stack>
      <Group>
        <Button size="sm" variant="outline" onClick={() => carregar(400)}>Chega em 0,4 s</Button>
        <Button size="sm" variant="outline" onClick={() => carregar(2500)}>Chega em 2,5 s</Button>
      </Group>
      <Paper withBorder padding={4}>
        {pronto ? <Stack gap="xs"><Text weight="bold" size="xl">1.284</Text><Text size="sm" color="up">+8% vs. qua.</Text></Stack> : <SkeletonLoader key={pedido.vez} count={2} />}
      </Paper>
    </Stack>
  );
}
export const ComEspera: Story = {
  name: "Espera de 1 s (delay): abaixo disso, nada pisca",
  parameters: { docs: { description: { story: "O SkeletonLoader espera 1 s (delay) antes de aparecer, como o Primer: o que chega antes não pisca um carregando. Enquanto espera, guarda a altura (a tela não pula) e segue com aria-busy." } } },
  render: () => <Espera />,
};
