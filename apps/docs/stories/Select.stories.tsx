import { Autocomplete, Button, ComboboxPopover, Icon, MultiSelect, Select, Stack, TagsInput } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const cidades = [{ group: "Ceará", items: ["Fortaleza", "Sobral", "Juazeiro do Norte"] }, { group: "São Paulo", items: ["São Paulo", "Campinas", { value: "santos", label: "Santos (sem lojas)", disabled: true }] }];
const lojas = ["Lume Jardins", "Lume Orla", "Lume Aldeota", "Lume Centro", "Lume Meireles"];

const meta = { title: "Combobox/Select", component: Select, args: { label: "Cidade", placeholder: "Escolha a cidade", data: cidades }, decorators: [(S) => <div style={{ maxWidth: "var(--cf-side-panel-width)" }}><S /></div>] } satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const ComBusca: Story = { name: "Com busca (searchable) e limpar", args: { searchable: true, clearable: true, defaultValue: "Sobral" } };
export const ComErro: Story = { args: { error: "Escolha uma cidade" } };
export const SoLeitura: Story = {
  name: "Só leitura (readOnly)",
  parameters: { docs: { description: { story: "Para quem só vê: o valor aparece num campo que recebe o foco e o leitor de tela lê, sem lista nem botão de limpar." } } },
  args: { readOnly: true, defaultValue: "Sobral" },
};
const cfops = [
  { value: "5102", label: "5.102 · Venda de mercadoria", description: "Dentro do estado; mercadoria comprada de terceiros." },
  { value: "5405", label: "5.405 · Venda com ST já retida", description: "Dentro do estado; o ICMS já foi pago antes, por substituição tributária." },
  { value: "6102", label: "6.102 · Venda para outro estado", description: "Fora do estado; para consumidor final não contribuinte, há DIFAL." },
  { value: "5910", label: "5.910 · Bonificação ou brinde", description: "Saída sem cobrança; o ICMS é calculado normalmente." },
  { value: "5202", label: "5.202 · Devolução de compra", description: "Devolve ao fornecedor a mercadoria comprada para revenda." },
  { value: "5152", label: "5.152 · Transferência", description: "Entre lojas da mesma empresa." },
  { value: "5949", label: "5.949 · Outra saída", description: "Saída que não se encaixa nos outros códigos." },
  { value: "5927", label: "5.927 · Baixa de estoque", description: "Perda, roubo ou deterioração." },
];
const perfis = [
  { value: "caixa", label: "Caixa", description: "Vende e recebe no PDV; não dá desconto acima do limite." },
  { value: "gerente", label: "Gerente de loja", description: "Aprova descontos, sangrias e trocas da própria loja." },
  { value: "estoquista", label: "Estoquista", description: "Recebe notas de entrada e faz inventário." },
  { value: "financeiro", label: "Financeiro", description: "Contas a pagar e a receber de todas as lojas.", disabled: true },
];
export const ComDescricao: Story = {
  name: "Com descrição embaixo de cada opção (a busca também procura nela)",
  parameters: { docs: { description: { story: "Com descrição, a lista mostra até 10 linhas de altura; quando há mais para rolar, a última opção some num véu em vez de aparecer cortada." } } },
  args: { label: "CFOP", placeholder: "Escolha o CFOP", data: cfops, searchable: true, defaultValue: "5102" },
};
export const VariosComDescricao: Story = { name: "MultiSelect com descrição", render: () => <MultiSelect label="Perfis do usuário" placeholder="Escolha os perfis" data={perfis} defaultValue={["caixa"]} /> };
const atividades = [
  { value: "4619200", label: "4619200 · Representantes comerciais e agentes do comércio de mercadorias em geral não especializado" },
  { value: "4649408", label: "4649408 · Comércio atacadista de produtos de higiene, limpeza e conservação domiciliar" },
  { value: "4789005", label: "4789005 · Comércio varejista de produtos saneantes domissanitários" },
  { value: "4763602", label: "4763602 · Comércio varejista de artigos esportivos" },
];
export const NomesCompridos: Story = {
  name: "MultiSelect com nomes compridos",
  parameters: { docs: { description: { story: "Nome que não cabe quebra a linha dentro da pílula, em vez de sumir nas reticências." } } },
  render: () => <div style={{ maxWidth: 520 }}><MultiSelect label="Atividades secundárias (CNAE)" placeholder="Buscar e acrescentar" data={atividades} searchable defaultValue={["4619200", "4649408", "4789005"]} /></div>,
};
export const DoServidor: Story = {
  name: "Opções do servidor: buscando e a busca falhou (loading, loadError, onRetry)",
  render: () => (
    <Stack>
      <Select label="Buscando" placeholder="Digite o nome" data={[]} searchable filter={false} loading />
      <Select label="Falhou" placeholder="Digite o nome" data={[]} searchable filter={false} loadError onRetry={() => undefined} />
    </Stack>
  ),
};
export const VariosSoLeitura: Story = { name: "MultiSelect só leitura (readOnly)", render: () => <MultiSelect label="Lojas" data={lojas} readOnly defaultValue={["Lume Jardins", "Lume Orla"]} /> };
export const Varios: Story = { name: "MultiSelect", render: () => <MultiSelect label="Lojas" placeholder="Escolha as lojas" data={lojas} clearable defaultValue={["Lume Jardins"]} /> };
export const Sugestoes: Story = { name: "Autocomplete", render: () => <Autocomplete label="Loja" placeholder="Comece a digitar" data={lojas} /> };
export const Etiquetas: Story = { name: "TagsInput", render: () => <TagsInput label="Categorias" placeholder="Digite e aperte Enter" data={["Calçados", "Acessórios", "Bolsas"]} defaultValue={["Calçados"]} clearable /> };

// produtos de cada tamanho e de cada subcategoria: com produto, não sai (lockedValues) e a contagem aparece na etiqueta
const produtosPorTamanho: Record<string, number> = { P: 8, M: 12, G: 5 };
function GradeDeTamanhos() {
  const [tamanhos, setTamanhos] = useState(["PP", "P", "M", "G", "GG"]);
  return (
    <TagsInput
      label="Grade de tamanhos"
      description="Arraste ou use Alt + seta para pôr na ordem da etiqueta."
      sortable
      lockedValues={Object.keys(produtosPorTamanho)}
      pillDescription={(t) => produtosPorTamanho[t]}
      value={tamanhos}
      onChange={setTamanhos}
    />
  );
}
export const Grade: Story = { name: "TagsInput: grade de tamanhos (sortable, lockedValues, pillDescription)", render: () => <GradeDeTamanhos /> };

// o app guarda o id de cada subcategoria pela posição: com onRename, sabe qual mudou de nome
const produtosPorSubcategoria: Record<string, number> = { Tênis: 42, Botas: 7 };
function Subcategorias() {
  const [subcategorias, setSubcategorias] = useState(["Tênis", "Sandálias", "Botas", "Chinelos"]);
  return (
    <TagsInput
      label="Subcategorias de Calçados"
      description="Duplo clique, Enter ou F2 renomeia."
      editable
      lockedValues={Object.keys(produtosPorSubcategoria)}
      pillDescription={(t) => produtosPorSubcategoria[t]}
      value={subcategorias}
      onChange={setSubcategorias}
    />
  );
}
export const SubcategoriasEditaveis: Story = { name: "TagsInput: subcategorias (editable, lockedValues, pillDescription)", render: () => <Subcategorias /> };

function ChipDeFiltro() {
  const [valor, setValor] = useState<string | null>("Hoje");
  return (
    <ComboboxPopover data={["Hoje", "Ontem", "Últimos 7 dias", "Este mês"]} value={valor} onChange={setValor}>
      <Button variant="outline" size="sm" rightSection={<Icon name="chevron-down" size="xs" />}>{valor ?? "Período"}</Button>
    </ComboboxPopover>
  );
}
export const Filtro: Story = { name: "ComboboxPopover (o chip de filtro)", render: () => <Stack align="flex-start"><ChipDeFiltro /></Stack> };
