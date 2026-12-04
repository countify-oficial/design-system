import { ActionIcon, Attachment, Badge, Card, FileIcon, Group, Icon, Stack, Text } from "@countify-oficial/core";
import { Dropzone } from "@countify-oficial/dropzone";
import type { Meta, StoryObj } from "@storybook/react-vite";

const nada = () => undefined;

const meta = {
  title: "Dados/Attachment e FileIcon",
  component: Attachment,
  args: { name: "NFe-48392.xml", size: 18 * 1024 },
  decorators: [(Story) => <div style={{ maxWidth: "var(--cf-side-panel-width)" }}><Story /></div>],
} satisfies Meta<typeof Attachment>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Enviado: Story = { name: "Enviado (done)", args: { description: <Badge variant="dot" color="up">Validado na SEFAZ</Badge>, onDownload: nada, onRemove: nada } };
export const Enviando: Story = { name: "Enviando (uploading)", args: { name: "DANFE-48392.pdf", size: 212 * 1024, status: "uploading", progress: 60, onCancel: nada } };
export const ComErro: Story = { name: "Com erro (error)", args: { name: "foto-da-avaria.jpg", size: 14.2 * 1024 * 1024, status: "error", error: "Acima do limite de 10 MB", onRemove: nada } };
export const Link: Story = { name: "Nome que abre o arquivo (href)", args: { name: "contrato-de-locacao-loja-centro-2027-assinado.pdf", size: 1.4 * 1024 * 1024, href: "#", description: "assinado em 02/12/2026", onDownload: nada } };
export const NomeComprido: Story = { name: "Nome comprido quebra sem estourar", args: { name: "relatorio_de_inventario_rotativo_loja_centro_dezembro_2026_versao_final_revisada.xlsx", size: 2.6 * 1024 * 1024, onDownload: nada, onRemove: nada } };

export const AbaixoDoDropzone: Story = {
  name: "Abaixo do Dropzone (anexos da nota)",
  render: () => (
    <Stack gap="sm">
      <Dropzone accept={[".xml", ".pdf", ".xlsx", ".jpg"]} maxSize={10 * 1024 * 1024} onDrop={nada}>
        <Dropzone.Idle><Icon name="upload" size="sm" /> Enviar XML, PDF ou planilha</Dropzone.Idle>
      </Dropzone>
      <Attachment.Group aria-label="Anexos da nota 48392">
        <Attachment name="NFe-48392.xml" size={18 * 1024} description={<Badge variant="dot" color="up">Validado na SEFAZ</Badge>} onDownload={nada} onRemove={nada} />
        <Attachment name="DANFE-48392.pdf" size={212 * 1024} status="uploading" progress={60} onCancel={nada} />
        <Attachment name="itens-da-nota.xlsx" size={36 * 1024} onDownload={nada} onRemove={nada} />
        <Attachment name="foto-da-avaria.jpg" size={14.2 * 1024 * 1024} status="error" error="Acima do limite de 10 MB" onRemove={nada} />
      </Attachment.Group>
    </Stack>
  ),
};

export const NoCartao: Story = {
  name: "Dentro de um cartão (com ação própria)",
  render: () => (
    <Card>
      <Stack gap="sm">
        <Text weight="medium">Documentos do fornecedor</Text>
        <Attachment.Group aria-label="Documentos do fornecedor">
          <Attachment name="contrato-social.pdf" size={880 * 1024} onOpen={nada} onDownload={nada} />
          <Attachment
            name="certidoes.zip"
            size={4.1 * 1024 * 1024}
            description="vence em 15/01/2027"
            actions={<ActionIcon aria-label="Compartilhar certidoes.zip" color="text2"><Icon name="email" size="sm" /></ActionIcon>}
          />
        </Attachment.Group>
      </Stack>
    </Card>
  ),
};

export const Icones: Story = {
  name: "FileIcon: tipos e tamanhos",
  render: () => (
    <Stack>
      <Group>
        {["nota.xml", "danfe.pdf", "itens.xlsx", "foto.jpg", "contrato.docx", "certidoes.zip", "retorno.ret"].map((n) => <FileIcon key={n} name={n} />)}
      </Group>
      <Group align="end">
        <FileIcon name=".pdf" size="sm" />
        <FileIcon name=".pdf" />
        <FileIcon name=".pdf" size="lg" label="Arquivo PDF" />
      </Group>
    </Stack>
  ),
};
