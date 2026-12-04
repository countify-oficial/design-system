import { PAGE_TAB_DRAG_TYPE, PageTabs, SplitView, Stack, Text, Title, type SplitSide } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const meta = { title: "Layout/SplitView", component: SplitView } satisfies Meta<typeof SplitView>;
export default meta;
type Story = StoryObj<typeof meta>;

const telas = ["Usuários", "Empresas", "Contabilistas"];
const moldura = { height: "calc(6 * var(--cf-list-row-height))", background: "var(--cf-color-card)", borderRadius: "var(--cf-radius-md)", boxShadow: "var(--cf-shadow-xs)" };

/** Arraste uma aba para a metade da esquerda ou da direita: ela se encaixa ali, ao lado da que está à vista. */
function AreaDeTrabalho() {
  const [ativa, setAtiva] = useState("Usuários");
  const [lados, setLados] = useState<Record<SplitSide, string> | null>(null);
  const ladoDe = (t: string): SplitSide | undefined => (lados ? (lados.start === t ? "start" : lados.end === t ? "end" : undefined) : t === ativa ? "start" : undefined);
  const soltar = (lado: SplitSide, t: string) => {
    const outra = lados ? (lado === "start" ? lados.end : lados.start) : ativa;
    if (t === outra) return;
    setLados(lado === "start" ? { start: t, end: outra } : { start: outra, end: t });
    setAtiva(t);
  };
  return (
    <Stack gap="xs">
      <PageTabs>
        {telas.map((t) => (
          <PageTabs.Tab
            key={t}
            href={`#${t}`}
            label={t}
            value={t}
            active={t === ativa}
            paired={t !== ativa && ladoDe(t) !== undefined}
            onClick={() => setAtiva(t)}
            onClose={lados && ladoDe(t) ? () => setLados(null) : undefined}
          />
        ))}
      </PageTabs>
      <SplitView dropType={PAGE_TAB_DRAG_TYPE} onDrop={soltar} style={moldura}>
        {telas.map((t) => (
          <SplitView.Pane key={t} side={ladoDe(t)} focused={t === ativa} onActivate={() => setAtiva(t)} style={{ padding: "var(--cf-space-6)" }}>
            <Title order={3}>{t}</Title>
            <Text color="text2">{lados ? "Clique num lado para pô-lo em foco; arraste a alça para mudar a largura." : "Arraste outra aba para uma das metades."}</Text>
          </SplitView.Pane>
        ))}
      </SplitView>
    </Stack>
  );
}

export const Padrao: Story = { name: "Área de trabalho: arraste a aba para uma metade", render: () => <AreaDeTrabalho /> };
