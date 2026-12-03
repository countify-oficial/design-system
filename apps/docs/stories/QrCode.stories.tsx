import { Group, QrCode, Text } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Dados/QrCode", component: QrCode } satisfies Meta<typeof QrCode>;
export default meta;
type Story = StoryObj<typeof meta>;

// um QR de exemplo, em SVG preto e branco como o servidor manda
const lado = [0, 1, 2, 3, 4, 5, 6];
const modulos = lado.flatMap((y) => lado.filter((x) => (x + y * 3) % 4 === 0).map((x) => `<rect x="${x + 1}" y="${y + 1}" width="1" height="1"/>`));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><rect width="9" height="9" fill="white"/>${modulos.join("")}</svg>`;
const src = `data:image/svg+xml,${encodeURIComponent(svg)}`;

export const Padrao: Story = {
  name: "Com fundo branco e sem fundo (mude para o modo escuro)",
  args: { src, alt: "QR de exemplo" },
  render: (args) => (
    <Group gap="xl" align="flex-start">
      <div><Text size="sm" color="text2">withBackground (padrão)</Text><QrCode {...args} size={160} /></div>
      <div><Text size="sm" color="text2">withBackground=false</Text><QrCode {...args} size={160} withBackground={false} /></div>
    </Group>
  ),
};
