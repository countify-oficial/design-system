import { PageTabs } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const meta = { title: "Navegação/PageTabs", component: PageTabs } satisfies Meta<typeof PageTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

function Exemplo({ telas }: { telas: string[] }) {
  const [abertas, setAbertas] = useState(telas);
  const [atual, setAtual] = useState(telas[0]);
  return (
    <PageTabs>
      {abertas.map((t) => (
        <PageTabs.Tab key={t} href={`#${t}`} label={t} icon="store" active={t === atual} onClick={() => setAtual(t)} onClose={() => setAbertas(abertas.filter((x) => x !== t))} />
      ))}
    </PageTabs>
  );
}

export const Padrao: Story = { name: "Padrão", render: () => <Exemplo telas={["Lojas", "Usuários", "Contabilistas"]} /> };

export const Muitas: Story = { name: "Muitas: a faixa rola para o lado", render: () => <Exemplo telas={Array.from({ length: 14 }, (_, i) => `Tela ${i + 1}`)} /> };

function QueReordena() {
  const [abertas, setAbertas] = useState(["Lojas", "Usuários", "Contabilistas", "Empresas"]);
  const [atual, setAtual] = useState("Lojas");
  return (
    <PageTabs
      onReorder={(de, para) => {
        const novas = [...abertas];
        novas.splice(para, 0, ...novas.splice(de, 1));
        setAbertas(novas);
      }}
    >
      {abertas.map((t) => (
        <PageTabs.Tab key={t} href={`#${t}`} label={t} icon="store" active={t === atual} onClick={() => setAtual(t)} onClose={() => setAbertas(abertas.filter((x) => x !== t))} />
      ))}
    </PageTabs>
  );
}

export const Reordena: Story = { name: "Que reordena: arraste, ou Alt + seta na aba", render: () => <QueReordena /> };
