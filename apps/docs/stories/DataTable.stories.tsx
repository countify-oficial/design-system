import { Button, DataTable, EmptyState, Group, Icon, NumberFormatter, NumberInput, Progress, Select, Stack, TagsInput, Text, TextInput, type DataTableColumn, type DataTableSort } from "@countify-oficial/core";
import { DateInput } from "@countify-oficial/dates";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";


// W-Indicadores, "Por categoria"
interface Categoria {
  nome: string;
  faturamento: number;
  participacao: number;
  pecas: number | null;
  expositores: number | null;
  porExpositor: number | null;
  vsMedia: number | null;
}
const categorias: Categoria[] = [
  { nome: "Cozinha", faturamento: 1520, participacao: 38, pecas: 31, expositores: 12, porExpositor: 126.67, vsMedia: 1.3 },
  { nome: "Papelaria", faturamento: 1110, participacao: 28, pecas: 14, expositores: 8, porExpositor: 138.75, vsMedia: 1.4 },
  { nome: "Utilidades", faturamento: 640, participacao: 16, pecas: 15, expositores: 9, porExpositor: 71.11, vsMedia: 0.7 },
  { nome: "Brinquedos", faturamento: 410, participacao: 10, pecas: 11, expositores: 7, porExpositor: 58.57, vsMedia: 0.6 },
  { nome: "Beleza", faturamento: 230, participacao: 6, pecas: 8, expositores: 4, porExpositor: 57.5, vsMedia: 0.6 },
  { nome: "Sem categoria", faturamento: 40, participacao: 1, pecas: null, expositores: null, porExpositor: null, vsMedia: null },
];
const reais = (v: number, casas = 0) => <NumberFormatter value={v} prefix="R$ " decimalScale={casas} fixedDecimalScale />;
const colunasCategoria: DataTableColumn<Categoria>[] = [
  { key: "nome", title: "Categoria", sortable: true },
  { key: "faturamento", title: "Faturamento", numeric: true, sortable: true, render: (c) => reais(c.faturamento) },
  {
    key: "participacao",
    title: "Participação",
    numeric: true,
    sortable: true,
    width: "20%",
    render: (c) => (
      <Group gap={3} justify="flex-end" wrap={false}>
        {/* a porcentagem ao lado já diz o valor: a barra é só desenho */}
        {c.pecas !== null && <Progress value={c.participacao} aria-hidden style={{ flex: 1 }} />}
        <span>{c.participacao}%</span>
      </Group>
    ),
  },
  { key: "pecas", title: "Peças", numeric: true, sortable: true },
  { key: "expositores", title: "Expositores", numeric: true, sortable: true },
  { key: "porExpositor", title: "Venda por expositor", numeric: true, sortable: true, render: (c) => (c.porExpositor === null ? null : reais(c.porExpositor, 2)) },
  {
    key: "vsMedia",
    title: "vs. média",
    numeric: true,
    sortable: true,
    render: (c) =>
      c.vsMedia === null ? null : (
        <Text component="span" inherit color={c.vsMedia >= 1 ? "up" : "down"}>
          {c.vsMedia >= 1 ? "▲" : "▼"} <NumberFormatter value={c.vsMedia} decimalScale={1} fixedDecimalScale suffix="×" />
        </Text>
      ),
  },
];

const meta = {
  title: "Dados/DataTable",
  component: DataTable<Categoria>,
  args: { columns: colunasCategoria, rows: categorias, getRowId: (c) => c.nome, "aria-label": "Por categoria" },
  parameters: {
    docs: {
      description: {
        component:
          "Tabela pronta: recebe colunas e linhas e resolve ordenação, seleção com barra de ações, paginação, carregando, vazio e falha. " +
          "Como no Primer: célula vazia fica em branco, número à direita com algarismos de largura igual (numeric), começa ordenada pela primeira coluna ordenável, 20 linhas por página (paginated) e três densidades. " +
          'Em espaço estreito ou quando as colunas não cabem, narrowLayout="list" põe cada linha numa ficha. No app do celular, a identidade usa lista (NavLink, DataList), com os campos juntos na linha.',
      },
    },
  },
} satisfies Meta<typeof DataTable<Categoria>>;
export default meta;
type Story = StoryObj<typeof meta>;

export const PorCategoria: Story = {
  name: "Números, participação e variação (W-Indicadores)",
  args: { defaultSort: { key: "faturamento", direction: "descending" } },
};

// W-Lojas, "Estabelecimentos"
interface Loja {
  id: string;
  nome: string;
  cidade: string;
  grupos: string;
  ativa: boolean;
}
const lojas: Loja[] = [
  ["Farol Jardins Ribeirão", "Ribeirão Preto · SP", ""],
  ["Farol Centro Ribeirão", "Ribeirão Preto · SP", ""],
  ["Trilha Parque Maceió", "Maceió · AL", ""],
  ["Lume Bosque Belém", "Belém · PA", "Lume, Lume Norte"],
  ["Lume Jardins Bosque", "Fortaleza · CE", "Lume, Lume Nordeste"],
  ["Lume Ilha", "São Luís · MA", "Lume, Lume Nordeste"],
  ["Lume Centro Maceió", "Maceió · AL", "Lume, Lume Nordeste"],
  ["Lume Centro Natal", "Natal · RN", "Lume, Lume Nordeste"],
  ["Lume Parque", "Belém · PA", "Lume, Lume Norte"],
  ["Lume Praça Belém", "Belém · PA", "Lume, Lume Norte"],
  ["Brisa Orla", "Fortaleza · CE", "Brisa"],
  ["Brisa Aldeota", "Fortaleza · CE", "Brisa"],
].map(([nome = "", cidade = "", grupos = ""], i) => ({ id: String(i + 1), nome, cidade, grupos, ativa: i !== 6 }));
const colunasLoja: DataTableColumn<Loja>[] = [
  { key: "nome", title: "Estabelecimento", sortable: true },
  { key: "cidade", title: "Cidade", sortable: true },
  { key: "grupos", title: "Grupos" },
  {
    key: "ativa",
    title: "Vendas",
    sortable: true,
    compare: (a, b) => Number(b.ativa) - Number(a.ativa),
    render: (l) => (
      <Text component="span" inherit color={l.ativa ? "up" : "text2"}>
        {l.ativa ? "● Ativa" : "Pausada"}
      </Text>
    ),
  },
];

function Selecao() {
  const [escolhidas, setEscolhidas] = useState<string[]>([]);
  const [aberta, setAberta] = useState<Loja | null>(null);
  return (
    <>
      <DataTable
        columns={colunasLoja}
        rows={lojas}
        getRowId={(l) => l.id}
        aria-label="Estabelecimentos"
        pageSize={5}
        selectable
        selectedIds={escolhidas}
        onSelectedIdsChange={setEscolhidas}
        onRowClick={setAberta}
        actions={
          <>
            <Button size="sm" variant="subtle">Mover para grupo</Button>
            <Button size="sm" variant="subtle" color="down" onClick={() => setEscolhidas([])}>Excluir</Button>
          </>
        }
      />
      <Text size="sm" color="text2">{aberta ? `Aberta: ${aberta.nome}` : "Clique numa linha para abrir o detalhe."}</Text>
    </>
  );
}
export const Selecionavel: Story = { name: "Seleção, barra de ações, paginação e linha clicável (W-Lojas)", render: () => <Selecao /> };

export const EmLista: Story = {
  name: "Em lista quando falta espaço (narrowLayout: abaixo de 600 px ou quando as colunas não cabem)",
  render: () => (
    <DataTable
      columns={colunasLoja.map((c) => (c.key === "grupos" ? { ...c, hideWhenNarrow: true } : c))}
      rows={lojas}
      getRowId={(l) => l.id}
      aria-label="Estabelecimentos em lista"
      narrowLayout="list"
      pageSize={5}
      selectable
    />
  ),
};

// oito colunas de 120 (com o recuo, uns 1.200): cabem em 1.440 e não numa moldura de 900, embora ela tenha mais de 600
export const EmListaQuandoAsColunasNaoCabem: Story = {
  name: "Em lista quando as colunas não cabem (moldura acima de 600)",
  render: () => (
    <DataTable
      columns={["Loja", "Cidade", "Bairro", "Gerente", "Telefone", "Abertura", "Área", "Vendas"].map((t, i) => ({
        key: String(i),
        title: t,
        width: 120,
        render: (l: { id: string }) =>
          t === "Vendas" ? <NumberInput aria-label={`Vendas da loja ${l.id}`} variant="cell" size="sm" defaultValue={Number(l.id) * 100} /> : `${t} ${l.id}`,
      }))}
      rows={[{ id: "1" }, { id: "2" }, { id: "3" }]}
      getRowId={(l) => l.id}
      aria-label="Lojas com muitas colunas"
      narrowLayout="list"
    />
  ),
};

interface ItemDoPedido { id: string; codigo: string; produto: string; quantidade: number }
const itensDoPedido: ItemDoPedido[] = [
  { id: "1", codigo: "7891000100103", produto: "Caneca esmaltada 350 ml", quantidade: 12 },
  { id: "2", codigo: "7891000055502", produto: "Jogo americano de linho, 4 peças", quantidade: 3 },
];
export const EmListaComCampo: Story = {
  name: "Em lista: título da ficha (narrowTitle) e campo embaixo do nome (stackWhenNarrow)",
  render: () => (
    <DataTable
      columns={[
        { key: "codigo", title: "Código de barras" },
        { key: "produto", title: "Produto" },
        { key: "quantidade", title: "Quantidade", width: 160, stackWhenNarrow: true, render: (r) => <NumberInput aria-label={`Quantidade de ${r.produto}`} defaultValue={r.quantidade} size="sm" /> },
      ]}
      rows={itensDoPedido}
      getRowId={(r) => r.id}
      aria-label="Itens do pedido"
      narrowLayout="list"
      narrowTitle={(r) => r.produto}
    />
  ),
};

export const CampoComoCelula: Story = {
  name: "Campos como célula de planilha (variant=\"cell\"): o contorno só ao passar o mouse na linha",
  render: () => (
    <DataTable
      columns={[
        { key: "codigo", title: "Código de barras", render: (r) => <TagsInput aria-label={`Códigos de ${r.produto}`} variant="cell" size="sm" defaultValue={[r.codigo]} /> },
        { key: "produto", title: "Produto" },
        { key: "quantidade", title: "Quantidade", numeric: true, width: 160, render: (r) => <NumberInput aria-label={`Quantidade de ${r.produto}`} variant="cell" size="sm" defaultValue={r.quantidade} /> },
        // o calendário só aparece na linha sob o mouse; a 2ª linha, desabilitada, fica vazia
        { key: "entrega", title: "Entrega", render: (r) => <DateInput aria-label={`Entrega de ${r.produto}`} variant="cell" size="sm" disabled={r.id === "2"} defaultValue={r.id === "1" ? new Date(2026, 11, 20) : null} /> },
      ]}
      rows={itensDoPedido}
      getRowId={(r) => r.id}
      aria-label="Itens do pedido"
      verticalSpacing="xs"
    />
  ),
};

// na ficha, o campo de célula com seção à direita (a seta do Select, o calendário) não corta o valor
interface RegraFiscal { id: string; destinatario: string; regime: string; cfop: string; inicio: Date }
const regrasFiscais: RegraFiscal[] = [
  { id: "1", destinatario: "Não contribuinte", regime: "Simples Nacional", cfop: "5102", inicio: new Date(2026, 0, 1) },
  { id: "2", destinatario: "Contribuinte", regime: "Lucro presumido", cfop: "6102", inicio: new Date(2026, 6, 1) },
];
export const EmListaComCampoDeCelula: Story = {
  name: "Em lista: Select e data como célula (variant=\"cell\") em coluna com width",
  render: () => (
    <DataTable
      columns={[
        { key: "destinatario", title: "Destinatário", width: 165, render: (r) => <Select aria-label={`Destinatário da regra ${r.id}`} variant="cell" size="sm" clearable data={["Contribuinte", "Não contribuinte"]} defaultValue={r.destinatario} /> },
        { key: "regime", title: "Regime", width: 165, render: (r) => <Select aria-label={`Regime da regra ${r.id}`} variant="cell" size="sm" data={["Simples Nacional", "Lucro presumido", "Lucro real"]} defaultValue={r.regime} /> },
        { key: "cfop", title: "CFOP", width: 75, render: (r) => <TextInput aria-label={`CFOP da regra ${r.id}`} variant="cell" size="sm" defaultValue={r.cfop} /> },
        { key: "inicio", title: "Vale de", width: 145, render: (r) => <DateInput aria-label={`Início da regra ${r.id}`} variant="cell" size="sm" defaultValue={r.inicio} /> },
      ]}
      rows={regrasFiscais}
      getRowId={(r) => r.id}
      aria-label="Regras fiscais"
      narrowLayout="list"
    />
  ),
};

// subcategorias com produtos não saem (lockedValues) e mostram quantos têm; o app guarda os ids pela posição (onRename)
interface CategoriaDoCadastro { id: string; nome: string; subcategorias: string[]; produtos: Record<string, number> }
function SubcategoriasNaTabela() {
  const [linhas, setLinhas] = useState<CategoriaDoCadastro[]>([
    { id: "1", nome: "Calçados", subcategorias: ["Tênis", "Sandálias", "Botas"], produtos: { Tênis: 42, Botas: 7 } },
    { id: "2", nome: "Cozinha", subcategorias: ["Panelas", "Canecas", "Talheres", "Potes"], produtos: { Canecas: 18 } },
  ]);
  const mudar = (id: string, subcategorias: string[]) => setLinhas((ls) => ls.map((l) => (l.id === id ? { ...l, subcategorias } : l)));
  return (
    <DataTable
      columns={[
        { key: "nome", title: "Categoria", width: 160 },
        {
          key: "subcategorias",
          title: "Subcategorias",
          stackWhenNarrow: true,
          render: (l) => (
            <TagsInput
              inputProps={{ "aria-label": `Subcategorias de ${l.nome}` }}
              size="sm"
              sortable
              editable
              lockedValues={Object.keys(l.produtos)}
              pillDescription={(t) => l.produtos[t]}
              value={l.subcategorias}
              onChange={(v) => mudar(l.id, v)}
            />
          ),
        },
      ]}
      rows={linhas}
      getRowId={(l) => l.id}
      aria-label="Categorias"
      narrowLayout="list"
      narrowTitle={(l) => l.nome}
    />
  );
}
export const ComEtiquetas: Story = { name: "Subcategorias na célula (TagsInput ordenável e editável)", render: () => <SubcategoriasNaTabela /> };

export const ComTotal: Story = {
  name: "Linha de total (total em cada coluna)",
  render: () => (
    <DataTable
      columns={[
        { key: "nome", title: "Categoria", total: "Total" },
        { key: "faturamento", title: "Faturamento", numeric: true, render: (c) => reais(c.faturamento), total: reais(categorias.reduce((s, c) => s + c.faturamento, 0)) },
        { key: "pecas", title: "Peças", numeric: true, total: categorias.reduce((s, c) => s + (c.pecas ?? 0), 0) },
      ]}
      rows={categorias}
      getRowId={(c) => c.nome}
      aria-label="Por categoria, com total"
    />
  ),
};

export const CabecalhoFixo: Story = {
  name: "Cabeçalho fixo, listrada e legenda",
  render: () => <DataTable columns={colunasLoja} rows={lojas} getRowId={(l) => l.id} caption="88 estabelecimentos · 4 grupos" maxHeight={260} stickyHeader stickyFirstColumn striped />,
};

export const Carregando: Story = {
  name: "Carregando",
  render: () => <DataTable columns={colunasLoja} rows={[]} getRowId={(l) => l.id} aria-label="Estabelecimentos" loading pageSize={5} selectable />,
};

export const Densidade: Story = {
  name: "Densidade (condensed, normal e spacious)",
  render: () => (
    <Stack gap={6}>
      {(["condensed", "normal", "spacious"] as const).map((d) => (
        <Stack key={d} gap={2}>
          <Text size="sm" color="text2">density=&quot;{d}&quot;</Text>
          <DataTable columns={colunasCategoria.slice(0, 4)} rows={categorias.slice(0, 3)} getRowId={(c) => c.nome} aria-label={`Por categoria, ${d}`} density={d} />
        </Stack>
      ))}
    </Stack>
  ),
};

export const Falha: Story = {
  name: "Falha ao carregar (error, com Tentar de novo)",
  render: () => <DataTable columns={colunasLoja} rows={[]} getRowId={(l) => l.id} aria-label="Estabelecimentos" error onRetry={() => undefined} />,
};

export const Vazia: Story = { name: "Vazia (texto padrão)", render: () => <DataTable columns={colunasLoja} rows={[]} getRowId={(l) => l.id} aria-label="Estabelecimentos" /> };

export const VaziaDoApp: Story = {
  name: "Vazia (EmptyState do app)",
  render: () => (
    <DataTable
      columns={colunasLoja}
      rows={[]}
      getRowId={(l) => l.id}
      aria-label="Estabelecimentos"
      emptyState={
        <EmptyState icon={<Icon name="search" />} title="Nenhum estabelecimento encontrado" description="Tente outro nome, cidade ou código.">
          <Button variant="dashed">+ Novo estabelecimento</Button>
        </EmptyState>
      }
    />
  ),
};

// paginação e ordenação no servidor: a página atual vem de uma "busca" que demora
function NoServidor() {
  const [sort, setSort] = useState<DataTableSort | null>({ key: "nome", direction: "ascending" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);
  const pedido = JSON.stringify([sort, page, pageSize]);
  const [resposta, setResposta] = useState<{ pedido: string; rows: Loja[]; total: number } | null>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const sinal = sort?.direction === "descending" ? -1 : 1;
      const todas = sort ? [...lojas].sort((a, b) => sinal * a[sort.key as "nome"].localeCompare(b[sort.key as "nome"], "pt-BR")) : lojas;
      setResposta({ pedido, rows: todas.slice((page - 1) * pageSize, page * pageSize), total: todas.length });
    }, 600);
    return () => clearTimeout(t);
  }, [pedido, sort, page, pageSize]);
  const pronta = resposta?.pedido === pedido ? resposta : null;
  return (
    <DataTable
      columns={colunasLoja.slice(0, 3)}
      rows={pronta?.rows ?? []}
      total={resposta?.total ?? lojas.length}
      loading={!pronta}
      getRowId={(l) => l.id}
      aria-label="Estabelecimentos"
      manual
      pageSize={pageSize}
      pageSizeOptions={[4, 8]}
      onPageSizeChange={setPageSize}
      page={page}
      onPageChange={setPage}
      sort={sort}
      onSortChange={setSort}
    />
  );
}
export const Servidor: Story = { name: "Paginação, linhas por página e ordenação no servidor (manual)", render: () => <NoServidor /> };

// notas fiscais de entrada e os itens de cada uma
interface Item {
  codigoBarras: string;
  produto: string;
  descricao: string;
  quantidade: number;
  valor: number;
}
interface Nota {
  id: string;
  numero: string;
  fornecedor: string;
  emissao: string;
  valor: number;
  itens: Item[];
}
const notas: Nota[] = [
  { id: "48211", numero: "NF 48.211", fornecedor: "Distribuidora Sol", emissao: "28/11/2026", valor: 3480, itens: [
    { codigoBarras: "7891000315507", produto: "Garrafa térmica 1 L", descricao: "Inox, tampa de rosca", quantidade: 40, valor: 3480 },
  ] },
  { id: "48392", numero: "NF 48.392", fornecedor: "Atacado Norte", emissao: "01/12/2026", valor: 12915.4, itens: [
    { codigoBarras: "7891000100103", produto: "Caneca de porcelana", descricao: "350 ml, branca", quantidade: 24, valor: 431.76 },
    { codigoBarras: "7896004000107", produto: "Jogo de copos 6 peças", descricao: "Vidro temperado, 300 ml", quantidade: 60, valor: 7194 },
    { codigoBarras: "7891234567895", produto: "Pote hermético 1 L", descricao: "Tampa com trava", quantidade: 120, valor: 5289.64 },
  ] },
  { id: "1204", numero: "NF 1.204", fornecedor: "Papelaria Central", emissao: "02/12/2026", valor: 640, itens: [
    { codigoBarras: "7897254100012", produto: "Caderno universitário", descricao: "10 matérias, 200 folhas", quantidade: 32, valor: 640 },
  ] },
  { id: "50017", numero: "NF 50.017", fornecedor: "Utilidades Lima", emissao: "03/12/2026", valor: 2210.5, itens: [
    { codigoBarras: "7898357410015", produto: "Tábua de corte", descricao: "Bambu, 30 × 20 cm", quantidade: 50, valor: 1250 },
    { codigoBarras: "7898357410022", produto: "Escorredor de louça", descricao: "Aço com bandeja", quantidade: 15, valor: 960.5 },
  ] },
];
const colunasNota: DataTableColumn<Nota>[] = [
  { key: "numero", title: "Nota", sortable: true, compare: (a, b) => Number(a.id) - Number(b.id), total: "Total" },
  { key: "fornecedor", title: "Fornecedor", sortable: true },
  { key: "emissao", title: "Emissão", hideWhenNarrow: true },
  { key: "valor", title: "Valor", numeric: true, sortable: true, render: (n) => reais(n.valor, 2), total: reais(notas.reduce((s, n) => s + n.valor, 0), 2) },
];
const itensDa = (n: Nota) => (
  <DataTable
    columns={[
      { key: "codigoBarras", title: "Código de barras" },
      { key: "produto", title: "Produto" },
      { key: "descricao", title: "Descrição", hideWhenNarrow: true },
      { key: "quantidade", title: "Qtd.", numeric: true },
      { key: "valor", title: "Valor", numeric: true, render: (i) => reais(i.valor, 2) },
    ]}
    rows={n.itens}
    getRowId={(i) => i.codigoBarras}
    getRowLabel={(i) => i.produto}
    aria-label={`Itens da ${n.numero}`}
    narrowLayout="list"
    verticalSpacing={2}
  />
);

export const LinhaQueAbre: Story = {
  name: "Linha que abre: itens da nota (com seleção, ordenação, paginação e total)",
  parameters: {
    docs: {
      description: {
        story:
          "O detalhe ocupa a parte visível da tabela e fica no lugar ao rolar para o lado. " +
          'No celular, prefira narrowLayout="list" (história seguinte): a linha e o detalhe aparecem sem rolar para o lado.',
      },
    },
  },
  render: () => (
    <DataTable
      columns={colunasNota}
      rows={notas}
      getRowId={(n) => n.id}
      aria-label="Notas de entrada"
      expandedRowContent={itensDa}
      getExpandLabel={(n) => `Itens da ${n.numero}`}
      defaultExpandedRowIds={["48392"]}
      selectable
      pageSize={3}
    />
  ),
};

export const LinhaQueAbreEmLista: Story = {
  name: "Linha que abre em lista (narrowLayout): o detalhe embaixo da ficha",
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <DataTable
        columns={colunasNota}
        rows={notas}
        getRowId={(n) => n.id}
        aria-label="Notas de entrada"
        narrowLayout="list"
        expandedRowContent={itensDa}
        getExpandLabel={(n) => `Itens da ${n.numero}`}
        defaultExpandedRowIds={["48392"]}
        selectable
      />
    </div>
  ),
};

// 412 produtos do cadastro: código de barras primeiro, depois produto e descrição
const nomesProduto = ["Caneca de porcelana", "Jogo de copos 6 peças", "Pote hermético 1 L", "Tábua de corte", "Garrafa térmica 1 L", "Caderno universitário"];
const produtos = Array.from({ length: 412 }, (_, i) => ({
  codigoBarras: String(7891000000000 + i * 137),
  produto: `${nomesProduto[i % nomesProduto.length] ?? ""} ${String(Math.floor(i / nomesProduto.length) + 1)}`,
  descricao: i % 3 === 0 ? "Linha casa" : "Linha escritório",
  estoque: (i * 37) % 250,
}));
export const LinhasPorPagina: Story = {
  name: "Linhas por página (25, 50 ou 100)",
  render: () => (
    <DataTable
      columns={[
        { key: "codigoBarras", title: "Código de barras" },
        { key: "produto", title: "Produto", sortable: true },
        { key: "descricao", title: "Descrição", hideWhenNarrow: true },
        { key: "estoque", title: "Estoque", numeric: true, sortable: true },
      ]}
      rows={produtos}
      getRowId={(p) => p.codigoBarras}
      getRowLabel={(p) => p.produto}
      aria-label="Produtos"
      narrowLayout="list"
      pageSizeOptions={[25, 50, 100]}
      maxHeight={420}
      stickyHeader
    />
  ),
};

export const CabeNaJanela: Story = {
  name: 'As linhas que cabem na janela (pageSize="fit")',
  parameters: { layout: "fullscreen" },
  render: () => (
    <DataTable
      columns={[
        { key: "codigoBarras", title: "Código de barras" },
        { key: "produto", title: "Produto", sortable: true },
        { key: "descricao", title: "Descrição", hideWhenNarrow: true },
        { key: "estoque", title: "Estoque", numeric: true, sortable: true },
      ]}
      rows={produtos}
      getRowId={(p) => p.codigoBarras}
      getRowLabel={(p) => p.produto}
      aria-label="Produtos"
      narrowLayout="list"
      pageSize="fit"
    />
  ),
};
