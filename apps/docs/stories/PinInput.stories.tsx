import { PinInput } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

const meta = { title: "Campos/PinInput", component: PinInput, args: { onComplete: fn() } } satisfies Meta<typeof PinInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { name: "Código de 4 algarismos" };
export const CodigoDaCamera: Story = { name: "Código da câmera (6, letras e números)", args: { length: 6, type: "alphanumeric", label: "Código da câmera" } };
export const Oculto: Story = { name: "Oculto (senha)", args: { mask: true } };
export const ComErro: Story = { args: { error: true, defaultValue: "1234" } };
export const Estreito: Story = { name: "Espaço estreito (as caixas encolhem)", args: { length: 6 }, decorators: [(S) => <div style={{ maxWidth: "var(--cf-app-shell-sidebar-width)" }}><S /></div>] };
export const NoCentro: Story = {
  name: "No meio, com traço (telas de entrada)",
  args: { length: 6, centered: true, groupSize: 3, variant: "outline", label: "Código do aplicativo autenticador" },
  decorators: [(S) => <div style={{ maxWidth: 420 }}><S /></div>],
};
export const LarguraToda: Story = {
  name: "Largura toda (alinhado com o rótulo)",
  args: { length: 6, fullWidth: true, variant: "outline", label: "Código do aplicativo autenticador" },
  decorators: [(S) => <div style={{ maxWidth: 360 }}><S /></div>],
};
