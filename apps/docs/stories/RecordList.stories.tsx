import { Badge, Button, Card, RecordList, Text, type RecordListGroup } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const meta = { title: "Dados/RecordList", component: RecordList, args: { groups: [], onOpen: () => undefined } } satisfies Meta<typeof RecordList>;
export default meta;
type Story = StoryObj<typeof meta>;

const grupos: RecordListGroup[] = [
  {
    id: "hoje",
    label: "Para hoje",
    items: [
      { id: "1", title: "Lume Jardins", end: "R$ 1.250,00", description: "Pedido 1001", descriptionEnd: <Text component="span" size="xs" weight="medium" color="warn">hoje</Text>, selectLabel: "Pedido 1001 de Lume Jardins" },
      { id: "2", title: "Lume Bosque, a loja de nome comprido que não cabe", end: "R$ 80,00", description: "Pedido 1002 · alterado", descriptionEnd: <Badge color="down">Atrasado</Badge>, selectLabel: "Pedido 1002 de Lume Bosque" },
    ],
  },
  { id: "depois", label: "Depois", items: [{ id: "3", title: "Farol Centro", end: "R$ 312,40", description: "Pedido 1003", descriptionEnd: "12 dias", selectLabel: "Pedido 1003 de Farol Centro" }] },
];

function Lista({ marca = false, embaixo = false }: { marca?: boolean; embaixo?: boolean }) {
  const [aberto, setAberto] = useState("1");
  const [marcados, setMarcados] = useState<string[]>(marca ? ["2"] : []);
  return (
    <Card padding="xs" style={{ maxWidth: "var(--cf-side-panel-width)" }}>
      <RecordList
        aria-label="Pedidos"
        groups={grupos}
        active={aberto}
        onOpen={setAberto}
        {...(marca ? { selectedIds: marcados, onSelectedIdsChange: setMarcados } : {})}
        selectionPosition={embaixo ? "bottom" : "top"}
        selectionLabel={marcados.length > 0 ? `${marcados.length} ${marcados.length === 1 ? "marcado" : "marcados"}` : undefined}
        selectionActions={marcados.length > 0 && <Button size="sm" variant="outline" onClick={() => setMarcados([])}>Desmarcar</Button>}
      />
    </Card>
  );
}

export const Padrao: Story = { name: "Em grupos, com um aberto", render: () => <Lista /> };
export const ComCaixas: Story = { name: "Com caixas de marcar e a barra no alto", render: () => <Lista marca /> };
export const BarraEmbaixo: Story = { name: "Com a barra embaixo (celular)", render: () => <Lista marca embaixo /> };
