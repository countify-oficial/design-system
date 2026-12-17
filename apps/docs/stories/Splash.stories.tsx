import { Splash } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

// Uma marca de exemplo (o logo de verdade fica em cada programa): o quadrado e o anel cheios ganham traço da mesma cor.
const marca = (
  <svg viewBox="0 0 40 40" height={96} role="img" aria-label="Marca de exemplo">
    <rect x="1" y="1" width="38" height="38" rx="8.92" fill="var(--cf-color-logo-tile)" stroke="var(--cf-color-logo-tile)" strokeWidth="1.2" pathLength={1} />
    <g data-spin="">
      <circle cx="20" cy="20" r="10.55" fill="none" stroke="var(--cf-color-logo-ring)" strokeWidth="5.86" pathLength={1} data-step="5" />
      <path d="M20 9.45 A10.55 10.55 0 0 1 30.55 20" fill="none" stroke="var(--cf-color-logo-arc)" strokeWidth="5.86" pathLength={1} data-step="7" />
    </g>
  </svg>
);

const meta = {
  title: "Feedback/Splash",
  component: Splash,
  args: { children: marca },
  parameters: { layout: "fullscreen", docs: { description: { component: "Abertura do programa, enquanto a sessão carrega. Para o carregamento de uma tela, use o esqueleto (SkeletonMask)." } } },
} satisfies Meta<typeof Splash>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { name: "Padrão" };
export const ComDemora: Story = { name: "Com demora de 1 s", args: { delay: 1000 } };
export const Demorando: Story = { name: "Demorando", args: { message: "Está demorando mais que o normal." } };
