import { ImageInput, reduceImage, Stack, Text } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";

const meta = {
  title: "Campos/ImageInput",
  component: ImageInput,
  args: { label: "Foto do produto", value: null, onChange: () => undefined },
} satisfies Meta<typeof ImageInput>;
export default meta;
type Story = StoryObj<typeof meta>;

// uma foto de exemplo, sem arquivo: um quadro desenhado
const exemplo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="#c9d6e8"/><circle cx="160" cy="120" r="60" fill="#5b7bb2"/></svg>')}`;

/** Escolhe, reduz no navegador (reduceImage) e simula o envio com a barra. */
function Envio({ falha }: { falha?: boolean }) {
  const [foto, setFoto] = useState<string | null>(null);
  const [envio, setEnvio] = useState<number | null>(null);
  const [erro, setErro] = useState(false);
  const [medida, setMedida] = useState("");
  // a foto trocada ou removida devolve a memória do blob:
  useEffect(() => () => {
    if (foto?.startsWith("blob:")) URL.revokeObjectURL(foto);
  }, [foto]);
  useEffect(() => {
    if (envio === null || envio >= 100) return;
    const t = setTimeout(() => {
      if (falha && envio >= 60) {
        setErro(true);
        setEnvio(null);
      } else setEnvio(envio + 20);
    }, 300);
    return () => clearTimeout(t);
  }, [envio, falha]);
  return (
    <Stack align="flex-start">
      <ImageInput
        label="Foto do produto"
        value={foto}
        status={erro ? "error" : envio !== null && envio < 100 ? "uploading" : "done"}
        progress={envio ?? 0}
        onRetry={() => {
          setErro(false);
          setEnvio(0);
        }}
        onChange={(arquivo) => {
          setErro(false);
          if (!arquivo) {
            setFoto(null);
            setMedida("");
            return;
          }
          reduceImage(arquivo)
            .then((r) => {
              setFoto(URL.createObjectURL(r.image));
              setMedida(`${String(r.width)} × ${String(r.height)}, ${String(Math.round(r.image.size / 1024))} KB (${r.image.type})`);
            })
            .catch(() => setFoto(URL.createObjectURL(arquivo)))
            .finally(() => setEnvio(0));
        }}
      />
      <Text size="sm" color="text2">{medida || "Clique, arraste uma imagem ou cole (Ctrl/Cmd + V) com o foco no + Foto ou no Trocar."}</Text>
    </Stack>
  );
}

export const Padrao: Story = { name: "Escolher, reduzir e enviar", render: () => <Envio /> };
export const Estados: Story = {
  render: () => (
    <Stack>
      <ImageInput label="Vazio" value={null} onChange={() => undefined} />
      <ImageInput label="Com foto" value={exemplo} onChange={() => undefined} />
      <ImageInput label="Enviando" value={exemplo} onChange={() => undefined} status="uploading" progress={45} />
      <ImageInput label="Erro (mensagem padrão)" value={exemplo} onChange={() => undefined} status="error" onRetry={() => undefined} />
      <ImageInput label="Erro do app" value={null} onChange={() => undefined} error="A foto precisa ter ao menos 600 px" />
      <ImageInput label="Só leitura" value={exemplo} onChange={() => undefined} readOnly />
      <ImageInput label="Desativado" value={null} onChange={() => undefined} disabled />
      <ImageInput label="Proporção 4:3" value={exemplo} onChange={() => undefined} ratio={4 / 3} />
    </Stack>
  ),
};
export const FalhaNoEnvio: Story = { name: "Falha no envio (Tentar de novo)", render: () => <Envio falha /> };
