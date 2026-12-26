import { CameraFrame, SimpleGrid, Text } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef } from "react";

const meta = {
  title: "Dados/CameraFrame",
  component: CameraFrame,
  parameters: { docs: { description: { component: "A imagem da câmera com a moldura de mira. Só a aparência: o app liga a câmera no videoRef, recorta o pedaço de cameraFrameArea(video) para ler, e põe e tira o badge." } } },
} satisfies Meta<typeof CameraFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

/** No lugar da câmera, um desenho: a página não pede permissão. */
function Exemplo({ badge, fundo = "#6b5d50" }: { badge?: string; fundo?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const tela = document.createElement("canvas");
    tela.width = 1280;
    tela.height = 720;
    const g = tela.getContext("2d");
    if (!g || !video.current) return;
    const desenhar = () => {
      g.fillStyle = fundo;
      g.fillRect(0, 0, 1280, 720);
      g.fillStyle = "#ffffff";
      g.fillRect(400, 210, 480, 300);
      g.fillStyle = "#000000";
      for (let i = 0; i < 60; i += 1) if ((i * 7) % 5 < 2) g.fillRect(460 + i * 6, 250, 6, 200);
    };
    desenhar();
    const relogio = setInterval(desenhar, 200);
    video.current.srcObject = tela.captureStream(5);
    return () => clearInterval(relogio);
  }, [fundo]);
  return <CameraFrame videoRef={video} badge={badge} />;
}

export const Padrao: Story = {
  name: "Procurando, lido, imagem clara e sem imagem",
  args: { videoRef: null },
  render: () => (
    <SimpleGrid cols={{ base: 1, sm: 2 }}>
      <div><Text size="sm" color="text2">Procurando</Text><Exemplo /></div>
      <div><Text size="sm" color="text2">Acabou de ler (badge)</Text><Exemplo badge="+ 1" /></div>
      <div><Text size="sm" color="text2">Imagem clara</Text><Exemplo fundo="#ffffff" /></div>
      <div><Text size="sm" color="text2">Câmera ainda desligada</Text><CameraFrame videoRef={null} /></div>
    </SimpleGrid>
  ),
};
