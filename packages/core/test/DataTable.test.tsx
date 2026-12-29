import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { Button, DataTable, Text, TextInput, type DataTableColumn } from "../src";
import { semViolacoes } from "./setup";

interface Loja {
  id: string;
  nome: string;
  cidade: string;
  vendas: number | null;
}
const lojas: Loja[] = [
  { id: "1", nome: "Lume Jardins", cidade: "Fortaleza", vendas: 1520 },
  { id: "2", nome: "Ávila Centro", cidade: "Sobral", vendas: 640 },
  { id: "3", nome: "Brisa", cidade: "Maceió", vendas: null },
  { id: "4", nome: "Lume Orla", cidade: "Fortaleza", vendas: 1110 },
];
const colunas: DataTableColumn<Loja>[] = [
  { key: "nome", title: "Loja", sortable: true },
  { key: "cidade", title: "Cidade" },
  { key: "vendas", title: "Vendas", numeric: true, sortable: true },
];
const id = (l: Loja) => l.id;
const nomes = () => screen.getAllByRole("rowheader").map((c) => c.textContent);

// As regras de verdade do CSS: o Vitest não monta os CSS Modules (as classes vêm vazias), então cada classe vira o
// elemento que a leva, e o :hover sai (o seletor vale para a linha que o mouse pegar).
const noLugarDaClasse: Record<string, string> = {
  "Table/Table.module.css": "root:table thead:thead tbody:tbody tfoot:tfoot tr:tr th:th td:td",
  "DataTable/DataTable.module.css": "root:[data-narrow] detail:td[id] detailBody:td[id]>div expand:[data-row-expand] cellLabel:span[data-cell-label]",
};
const seletores = (arquivo: string, filtro: RegExp) => {
  const troca = new Map(noLugarDaClasse[arquivo]?.split(" ").map((par) => par.split(":") as [string, string]));
  const css = readFileSync(join(import.meta.dirname, "../src", arquivo), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  // separa pelas vírgulas de fora dos parênteses (":is(th, td)" é um seletor só)
  const partes = (lista: string) => lista.split(/,(?![^(]*\))/).map((p) => p.trim());
  return [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)]
    .flatMap((m) => partes(m[1] ?? ""))
    .filter((sel) => filtro.test(sel))
    .map((sel) => sel.replaceAll(":hover", "").replace(/\.([a-zA-Z]+)/g, (_, c: string) => troca.get(c) ?? `.${c}`));
};
const pegos = (filtro: RegExp) =>
  ["Table/Table.module.css", "DataTable/DataTable.module.css"].flatMap((a) => seletores(a, filtro)).flatMap((sel) => [...document.querySelectorAll(sel)]);

describe("DataTable", () => {
  it("cabeçalho de linha, números no formato do idioma, vazio em branco, legenda e axe", async () => {
    const { container } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} caption="Hoje" />);
    expect(screen.getByRole("table", { name: "Hoje" })).toBeTruthy();
    const jardins = screen.getByRole("row", { name: /^Lume Jardins/ });
    expect(within(jardins).getByRole("cell", { name: "1.520" }).hasAttribute("data-numeric")).toBe(true);
    expect(screen.getByRole("columnheader", { name: "Vendas" }).hasAttribute("data-numeric")).toBe(true);
    expect(within(screen.getByRole("row", { name: /^Brisa/ })).getAllByRole("cell").map((c) => c.textContent)).toEqual(["Maceió", ""]);
    expect(screen.getByRole("columnheader", { name: "Cidade" }).hasAttribute("aria-sort")).toBe(false);
    await semViolacoes(container);
  });

  it("linha de total no pé, com o número no formato do idioma; sem linhas ou carregando, não aparece", async () => {
    const comTotal = colunas.map((c) => ({ ...c, total: { nome: "Total", vendas: 3270 }[c.key] }));
    const { container, rerender } = render(<DataTable columns={comTotal} rows={lojas} getRowId={id} selectable aria-label="Lojas" />);
    const total = screen.getByRole("row", { name: /Total/ });
    expect(total.closest("tfoot")).toBeTruthy();
    expect(total.children).toHaveLength(4);
    expect(within(total).getByRole("cell", { name: "3.270" }).hasAttribute("data-numeric")).toBe(true);
    await semViolacoes(container);
    rerender(<DataTable columns={comTotal} rows={[]} getRowId={id} aria-label="Lojas" />);
    expect(container.querySelector("tfoot")).toBeNull();
    rerender(<DataTable columns={comTotal} rows={lojas} getRowId={id} loading aria-label="Lojas" />);
    expect(container.querySelector("tfoot")).toBeNull();
    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} aria-label="Lojas" />);
    expect(container.querySelector("tfoot")).toBeNull();
  });

  it("começa ordenada pela primeira coluna ordenável, crescente; defaultSort escolhe outra ou nenhuma; manual não", () => {
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} />);
    expect(screen.getByRole("columnheader", { name: "Loja" }).getAttribute("aria-sort")).toBe("ascending");
    expect(nomes()).toEqual(["Ávila Centro", "Brisa", "Lume Jardins", "Lume Orla"]);
    cleanup();
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} defaultSort={{ key: "vendas", direction: "descending" }} />);
    expect(nomes()).toEqual(["Lume Jardins", "Lume Orla", "Ávila Centro", "Brisa"]);
    cleanup();
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} defaultSort={null} />);
    expect(nomes()).toEqual(["Lume Jardins", "Ávila Centro", "Brisa", "Lume Orla"]);
    cleanup();
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} manual />);
    expect(screen.getByRole("columnheader", { name: "Loja" }).getAttribute("aria-sort")).toBe("none");
  });

  it("ordena ao clicar: texto em pt-BR (Á com o A), números de verdade, vazios no fim nos dois sentidos", () => {
    const onSortChange = vi.fn();
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} onSortChange={onSortChange} defaultSort={null} />);
    const loja = screen.getByRole("columnheader", { name: "Loja" });
    expect(loja.getAttribute("aria-sort")).toBe("none");
    fireEvent.click(screen.getByRole("button", { name: "Loja" }));
    expect(loja.getAttribute("aria-sort")).toBe("ascending");
    expect(nomes()).toEqual(["Ávila Centro", "Brisa", "Lume Jardins", "Lume Orla"]);
    fireEvent.click(screen.getByRole("button", { name: "Loja" }));
    expect(loja.getAttribute("aria-sort")).toBe("descending");
    expect(onSortChange).toHaveBeenLastCalledWith({ key: "nome", direction: "descending" });

    // coluna de números: primeiro do maior para o menor, depois o contrário
    fireEvent.click(screen.getByRole("button", { name: "Vendas" }));
    expect(nomes()).toEqual(["Lume Jardins", "Lume Orla", "Ávila Centro", "Brisa"]);
    expect(loja.getAttribute("aria-sort")).toBe("none");
    fireEvent.click(screen.getByRole("button", { name: "Vendas" }));
    expect(nomes()).toEqual(["Ávila Centro", "Lume Orla", "Lume Jardins", "Brisa"]);
  });

  it("ordenação controlada e comparação própria da coluna", () => {
    const porCidade: DataTableColumn<Loja>[] = [{ key: "nome", title: "Loja", sortable: true, compare: (a, b) => a.cidade.localeCompare(b.cidade, "pt-BR") }];
    const { rerender } = render(<DataTable columns={porCidade} rows={lojas} getRowId={id} sort={null} onSortChange={() => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: "Loja" }));
    expect(nomes()).toEqual(["Lume Jardins", "Ávila Centro", "Brisa", "Lume Orla"]);
    rerender(<DataTable columns={porCidade} rows={lojas} getRowId={id} sort={{ key: "nome", direction: "ascending" }} onSortChange={() => undefined} />);
    expect(nomes()).toEqual(["Lume Jardins", "Lume Orla", "Brisa", "Ávila Centro"]);
  });

  it("paginação no cliente: corta, mostra o intervalo e volta à 1 ao ordenar", () => {
    const onPageChange = vi.fn();
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} pageSize={3} onPageChange={onPageChange} defaultSort={null} />);
    expect(nomes()).toEqual(["Lume Jardins", "Ávila Centro", "Brisa"]);
    expect(screen.getByText("1–3 de 4")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Página 2" }));
    expect(nomes()).toEqual(["Lume Orla"]);
    expect(screen.getByText("4–4 de 4")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Loja" }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    expect(nomes()).toEqual(["Ávila Centro", "Brisa", "Lume Jardins"]);
  });

  it("paginated: 20 por página sem o app dizer; com pageSizeOptions, 20 se for uma delas", () => {
    const muitas = Array.from({ length: 45 }, (_, i) => ({ id: String(i + 1), nome: `Loja ${String(i + 1)}`, cidade: "Fortaleza", vendas: i }));
    render(<DataTable columns={colunas} rows={muitas} getRowId={id} paginated aria-label="Lojas" />);
    expect(screen.getByText("1–20 de 45")).toBeTruthy();
    cleanup();
    render(<DataTable columns={colunas} rows={muitas} getRowId={id} pageSizeOptions={[10, 20, 50]} aria-label="Lojas" />);
    expect(screen.getByText("1–20 de 45")).toBeTruthy();
  });

  it("density: só o recuo vertical das células; verticalSpacing manda mais", () => {
    const { rerender } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} aria-label="Lojas" density="condensed" />);
    const tabela = () => screen.getByRole("table");
    expect(tabela().style.getPropertyValue("--table-vertical-spacing")).toBe("var(--cf-space-2)");
    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} aria-label="Lojas" density="spacious" />);
    expect(tabela().style.getPropertyValue("--table-vertical-spacing")).toBe("var(--cf-space-4)");
    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} aria-label="Lojas" />);
    expect(tabela().style.getPropertyValue("--table-vertical-spacing")).toBe("");
    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} aria-label="Lojas" density="spacious" verticalSpacing={1} />);
    expect(tabela().style.getPropertyValue("--table-vertical-spacing")).toBe("var(--cf-space-1)");
  });

  it("error: no corpo, a parte que não carregou (alert) com Tentar de novo; sem total nem paginação", async () => {
    const onRetry = vi.fn();
    const comTotal = colunas.map((c) => ({ ...c, total: { nome: "Total", vendas: 3270 }[c.key] }));
    const { container, rerender } = render(<DataTable columns={comTotal} rows={lojas} getRowId={id} pageSize={2} error onRetry={onRetry} aria-label="Lojas" />);
    const alerta = screen.getByRole("alert");
    expect(alerta.textContent).toContain("Esta parte não carregou");
    expect(screen.queryAllByRole("rowheader")).toHaveLength(0);
    expect(container.querySelector("tfoot")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
    fireEvent.click(within(alerta).getByRole("button", { name: "Tentar de novo" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    await semViolacoes(container);
    rerender(<DataTable columns={colunas} rows={[]} getRowId={id} error="Sem conexão com a loja" aria-label="Lojas" />);
    expect(screen.getByRole("cell", { name: "Sem conexão com a loja" })).toBeTruthy();
  });

  it("sem paginação quando cabe numa página", () => {
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} pageSize={10} />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("manual (servidor): não ordena nem corta; o total dá as páginas", () => {
    const onSortChange = vi.fn();
    render(
      <DataTable columns={colunas} rows={lojas.slice(0, 2)} getRowId={id} manual pageSize={2} page={3} total={40} sort={null} onSortChange={onSortChange} onPageChange={() => undefined} />,
    );
    expect(screen.getByText("5–6 de 40")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Vendas" }));
    // coluna de números começa do maior para o menor
    expect(onSortChange).toHaveBeenCalledWith({ key: "vendas", direction: "descending" });
    expect(nomes()).toEqual(["Lume Jardins", "Ávila Centro"]);
  });

  it("seleção: caixa por linha com o nome, todas da página (meio marcada), anúncio e barra de ações", async () => {
    const onSelectedIdsChange = vi.fn();
    const { container } = render(
      <DataTable columns={colunas} rows={lojas} getRowId={id} pageSize={3} selectable onSelectedIdsChange={onSelectedIdsChange} actions={<Button size="sm">Mover</Button>} />,
    );
    const todas = screen.getByRole<HTMLInputElement>("checkbox", { name: "Selecionar todas desta página" });
    fireEvent.click(screen.getByRole("checkbox", { name: "Selecionar Lume Jardins" }));
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["1"]);
    expect([todas.checked, todas.indeterminate]).toEqual([false, true]);
    expect(screen.getByRole("status").textContent).toBe("1 selecionada");
    expect(within(screen.getByRole("toolbar", { name: "Ações das linhas selecionadas" })).getByRole("button", { name: "Mover" })).toBeTruthy();
    // o lugar da barra embaixo da tabela, só enquanto ela está à vista
    expect(container.querySelector("[data-with-bar]")).toBeTruthy();

    fireEvent.click(todas);
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["1", "2", "3"]);
    expect([todas.checked, todas.indeterminate]).toEqual([true, false]);
    expect(screen.getByRole("status").textContent).toBe("3 selecionadas");
    await semViolacoes(container);

    // a outra página tem o próprio "todas"; a seleção de antes continua
    fireEvent.click(screen.getByRole("button", { name: "Página 2" }));
    expect(todas.checked).toBe(false);
    fireEvent.click(todas);
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["1", "2", "3", "4"]);
    fireEvent.click(todas);
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["1", "2", "3"]);
  });

  it("seleção controlada: as caixas seguem selectedIds; a barra sai sem a contagem", async () => {
    const { container, rerender } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} selectable selectedIds={["2"]} onSelectedIdsChange={() => undefined} actions="Mover" />);
    expect(screen.getByRole("toolbar").textContent).toBe("1 selecionadaMoverDesmarcar");
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Selecionar Ávila Centro" }).checked).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: "Selecionar Brisa" }));
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Selecionar Brisa" }).checked).toBe(false);
    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} selectable selectedIds={[]} onSelectedIdsChange={() => undefined} actions="Mover" />);
    expect(screen.getByRole("toolbar").textContent).toBe("Mover");
    await waitFor(() => expect(screen.queryByRole("toolbar")).toBeNull());
    expect(container.querySelector("[data-with-bar]")).toBeNull();
  });

  it("linha clicável: abre pela linha e pelo botão do nome; a caixa de marcar não abre", () => {
    const abrir = vi.fn();
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} selectable onRowClick={abrir} getRowLabel={(l) => `loja ${l.nome}`} />);
    fireEvent.click(screen.getByRole("cell", { name: "Sobral" }));
    expect(abrir).toHaveBeenLastCalledWith(lojas[1]);
    fireEvent.click(screen.getByRole("button", { name: "Lume Orla" }));
    expect(abrir).toHaveBeenLastCalledWith(lojas[3]);
    expect(abrir).toHaveBeenCalledTimes(2);
    const caixa = screen.getByRole("checkbox", { name: "Selecionar loja Brisa" });
    fireEvent.click(caixa);
    const celula = caixa.closest("td");
    if (!celula) throw new Error("a caixa fica numa célula");
    fireEvent.click(celula);
    expect(abrir).toHaveBeenCalledTimes(2);
  });

  it("carregando: blocos no lugar das linhas e aria-busy; vazio: o texto padrão ou o do app", async () => {
    const { container, rerender } = render(<DataTable columns={colunas} rows={[]} getRowId={id} loading pageSize={3} selectable />);
    expect(screen.getByRole("table").getAttribute("aria-busy")).toBe("true");
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Selecionar todas desta página" }).disabled).toBe(true);
    await semViolacoes(container);
    rerender(<DataTable columns={colunas} rows={[]} getRowId={id} />);
    expect(screen.getByRole("table").hasAttribute("aria-busy")).toBe(false);
    expect(screen.getByRole("cell", { name: "Nada para mostrar" }).getAttribute("colspan")).toBe("3");
    rerender(<DataTable columns={colunas} rows={[]} getRowId={id} emptyState="Nenhuma loja" />);
    expect(screen.getByRole("cell", { name: "Nenhuma loja" })).toBeTruthy();
  });

  it("em lista: vira lista abaixo de 600 px ou quando as colunas não cabem; em lista, mede de novo a tabela fora da lista", () => {
    const medidas = { moldura: 1000, tabela: 1000, barra: 0 };
    const largura = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this === document.documentElement ? window.innerWidth : medidas.moldura;
    });
    // a barra de rolagem é a da página, em volta da tabela
    const total = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return medidas.moldura + (this === document.body ? medidas.barra : 0);
    });
    // em lista, as células se empilham e o conteúdo cabe na moldura: só fora dela se lê a largura das colunas
    const conteudo = vi
      .spyOn(HTMLElement.prototype, "scrollWidth", "get")
      .mockImplementation(function (this: HTMLElement) {
        return this.parentElement?.hasAttribute("data-list") ? medidas.moldura : medidas.tabela;
      });
    const tabela = (narrowLayout: "list" | "scroll") => <DataTable columns={colunas} rows={lojas} getRowId={id} narrowLayout={narrowLayout} aria-label="Lojas" />;
    const { container, rerender } = render(tabela("list"));
    const raiz = () => container.firstElementChild?.hasAttribute("data-list");
    expect(raiz()).toBe(false);
    medidas.tabela = 1200;
    rerender(tabela("list"));
    expect(raiz()).toBe(true);
    // a primeira medida larga (fonte carregando, linhas de exemplo) não a prende em lista: com 900 numa moldura de 1000, volta a tabela
    medidas.tabela = 900;
    rerender(tabela("list"));
    expect(raiz()).toBe(false);
    medidas.tabela = 1200;
    rerender(tabela("list"));
    expect(raiz()).toBe(true);
    // continua em lista e devolve a altura que prendeu para medir
    rerender(tabela("list"));
    expect(raiz()).toBe(true);
    expect((container.firstElementChild as HTMLElement).style.minHeight).toBe("");
    medidas.moldura = 1300;
    rerender(tabela("list"));
    expect(raiz()).toBe(false);
    medidas.moldura = 599;
    medidas.tabela = 599;
    rerender(tabela("list"));
    expect(raiz()).toBe(true);
    // 599 por causa da barra que as fichas fizeram aparecer: sem ela cabe a tabela
    medidas.barra = 15;
    rerender(tabela("list"));
    expect(raiz()).toBe(false);
    medidas.barra = 0;
    rerender(tabela("list"));
    expect(raiz()).toBe(true);
    rerender(tabela("scroll"));
    expect(raiz()).toBe(false);
    largura.mockRestore();
    total.mockRestore();
    conteudo.mockRestore();
  });

  it("em lista: o campo e o texto de uma linha descem para a linha de baixo, em vez de cortar o valor", () => {
    const campo = (nome: string) => (l: Loja) => <input aria-label={`${nome} de ${l.nome}`} defaultValue={l.cidade} />;
    const comCampo: DataTableColumn<Loja>[] = [
      { key: "nome", title: "Loja" },
      { key: "cidade", title: "Cidade", width: 165, render: campo("Cidade") },
      { key: "uf", title: "UF", stackWhenNarrow: true, render: campo("UF") },
      { key: "apelido", title: "Apelido", render: (l) => <Text truncate>Apelido de {l.nome}</Text> },
      { key: "vendas", title: "Vendas", numeric: true },
    ];
    // no jsdom a moldura mede 0: a tabela vira lista
    const { container } = render(<DataTable columns={comCampo} rows={lojas.slice(0, 1)} getRowId={id} narrowLayout="list" selectable aria-label="Lojas" />);
    expect(container.firstElementChild?.hasAttribute("data-list")).toBe(true);
    // só a célula do campo e a do `Text truncate`; as outras, a empilhada (stackWhenNarrow) e a da caixa de marcar não mudam
    expect(pegos(/\[type="radio"\]\), \[data-truncate\]\)$/)).toEqual([screen.getByLabelText("Cidade de Lume Jardins").closest("td"), screen.getByText("Apelido de Lume Jardins").closest("td")]);
    const css = readFileSync(join(import.meta.dirname, "../src/DataTable/DataTable.module.css"), "utf8");
    expect(css).toMatch(/\[type="radio"\]\), \[data-truncate\]\) \{\s+flex-wrap: wrap;/);
    expect(css).toMatch(/\[type="radio"\]\), \[data-truncate\]\) > :not\(\.cellLabel\) \{\s+flex-grow: 1;/);
  });

  it("em lista com campo de célula: o lugar do ícone vale para todos os valores; sem campo de célula, nada muda", () => {
    const comCampo: DataTableColumn<Loja>[] = [
      { key: "nome", title: "Loja" },
      { key: "cidade", title: "Cidade", render: (l) => <TextInput variant="cell" aria-label={`Cidade de ${l.nome}`} defaultValue={l.cidade} /> },
      { key: "uf", title: "UF", stackWhenNarrow: true, render: (l) => <TextInput variant="cell" aria-label={`UF de ${l.nome}`} /> },
      { key: "vendas", title: "Vendas", numeric: true },
    ];
    const tabela = <DataTable columns={comCampo} rows={lojas.slice(0, 1)} getRowId={id} narrowLayout="list" selectable aria-label="Lojas" />;
    const { rerender } = render(tabela);
    const comLugar = /table:has\(.*\[data-variant="cell"\] > input\)$/;
    expect(pegos(comLugar)).toEqual([screen.getByRole("table", { name: "Lojas" })]);
    // o valor sem campo recua o mesmo tanto; a caixa de marcar, a primeira coluna e a empilhada (stackWhenNarrow) não
    expect(pegos(/:not\(:has\(input\)\):has\(> \.cellLabel\)$/)).toEqual([screen.getByText("1.520").closest("td")]);
    expect(pegos(/\[data-variant="cell"\]:has\(> input\)$/)).toEqual([screen.getByLabelText("Cidade de Lume Jardins").parentElement]);
    rerender(<DataTable columns={colunas} rows={lojas.slice(0, 1)} getRowId={id} narrowLayout="list" selectable aria-label="Lojas" />);
    expect(pegos(comLugar)).toEqual([]);
  });

  it("em lista: a caixa do campo de célula empilhado fica na largura do nome, na coluna de número sempre e na de texto no toque", () => {
    const comCampo: DataTableColumn<Loja>[] = [
      { key: "nome", title: "Loja" },
      { key: "vendas", title: "Vendas", numeric: true, stackWhenNarrow: true, render: (l) => <TextInput variant="cell" aria-label={`Vendas de ${l.nome}`} /> },
      { key: "uf", title: "UF", stackWhenNarrow: true, render: (l) => <TextInput variant="cell" aria-label={`UF de ${l.nome}`} /> },
    ];
    render(<DataTable columns={comCampo} rows={lojas.slice(0, 1)} getRowId={id} narrowLayout="list" aria-label="Lojas" />);
    const caixa = (nome: string) => screen.getByLabelText(`${nome} de Lume Jardins`).parentElement;
    expect(pegos(/\[data-stack-narrow\]\[data-numeric\] \[data-variant="cell"\]$/)).toEqual([caixa("Vendas")]);
    expect(pegos(/\[data-stack-narrow\] \[data-variant="cell"\]$/)).toEqual([caixa("Vendas"), caixa("UF")]);
  });

  it("em lista: o leitor de tela ouve o nome da coluna, a célula vazia some e o ⋯ fica na linha do nome", () => {
    const comAcoes: DataTableColumn<Loja>[] = [
      { key: "nome", title: "Loja" },
      { key: "vazia", title: "Prazo", render: () => "—" },
      { key: "cidade", title: "Cidade" },
      { key: "id", title: "Ações", topWhenNarrow: true, render: (l) => <button>Ações: {l.nome}</button> },
    ];
    render(<DataTable columns={comAcoes} rows={lojas.slice(0, 1)} getRowId={id} narrowLayout="list" selectable aria-label="Lojas" />);
    // WCAG 1.3.1: em lista o cabeçalho sai, e o nome da coluna só existe na célula
    expect(screen.getByRole("cell", { name: /^Cidade ?Fortaleza$/ })).toBeTruthy();
    expect(screen.getByText("—").closest("td")?.hasAttribute("data-no-value")).toBe(true);
    expect(screen.getByText("Fortaleza").closest("td")?.hasAttribute("data-no-value")).toBe(false);
    expect(pegos(/\[data-top-narrow\]$/)).toEqual([screen.getByRole("button", { name: /^Ações/ }).closest("td")]);
    // a caixa de cima diz o que marca
    expect(screen.getByText("Selecionar todas desta página")).toBeTruthy();
  });

  it("em lista: papéis de tabela, nome da coluna na célula, ordenar e selecionar todas em cima", async () => {
    const { container } = render(
      <DataTable columns={colunas.map((c) => ({ ...c, hideWhenNarrow: c.key === "cidade" }))} rows={lojas} getRowId={id} narrowLayout="list" selectable aria-label="Lojas" />,
    );
    expect(container.querySelector("tbody")?.getAttribute("role")).toBe("rowgroup");
    const jardins = screen.getByRole("row", { name: /Lume Jardins/ });
    expect(jardins.querySelector("[data-hide-narrow]")?.textContent).toContain("Fortaleza");
    expect(jardins.lastElementChild?.textContent).toBe("Vendas1.520");
    fireEvent.click(screen.getByRole("combobox", { name: "Ordenar por" }));
    fireEvent.click(screen.getByRole("option", { name: "Vendas (decrescente)" }));
    expect(nomes()).toEqual(["Lume Jardins", "Lume Orla", "Ávila Centro", "Brisa"]);
    fireEvent.click(screen.getAllByRole("checkbox", { name: "Selecionar todas desta página" })[0] as HTMLElement);
    expect(screen.getAllByRole("checkbox", { checked: true })).toHaveLength(6);
    await semViolacoes(container);
  });

  it("linha que abre: seta com aria-expanded e aria-controls, detalhe na largura toda, Enter e Espaço alternam", async () => {
    const user = userEvent.setup();
    const abrir = vi.fn();
    const onExpandedRowIdsChange = vi.fn();
    const comTotal = colunas.map((c) => ({ ...c, total: { nome: "Total", vendas: 3270 }[c.key] }));
    const { container } = render(
      <DataTable columns={comTotal} rows={lojas} getRowId={id} selectable onRowClick={abrir} onExpandedRowIdsChange={onExpandedRowIdsChange} aria-label="Lojas"
        expandedRowContent={(l) => `Itens de ${l.nome}`} getExpandLabel={(l) => `Itens da ${l.nome}`} />,
    );
    const seta = screen.getByRole("button", { name: "Itens da Lume Jardins" });
    expect(seta.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("columnheader", { name: "Detalhes" })).toBeTruthy();
    // a seta não abre o detalhe da linha (onRowClick)
    await user.click(seta);
    expect(abrir).not.toHaveBeenCalled();
    expect(onExpandedRowIdsChange).toHaveBeenLastCalledWith(["1"]);
    expect(seta.getAttribute("aria-expanded")).toBe("true");
    const detalhe = screen.getByText("Itens de Lume Jardins").closest("td") as HTMLElement;
    // o leitor de tela anuncia o detalhe como um grupo com o nome da seta
    expect(screen.getByRole("group", { name: "Itens da Lume Jardins" }).closest("td")).toBe(detalhe);
    expect(detalhe.id).toBe(seta.getAttribute("aria-controls"));
    // a caixa, a seta e as três colunas
    expect(detalhe.getAttribute("colspan")).toBe("5");
    expect(seta.closest("tr")?.nextElementSibling).toBe(detalhe.closest("tr"));
    expect(screen.getByRole("row", { name: /Total/ }).children).toHaveLength(5);
    await semViolacoes(container);

    screen.getByRole("button", { name: "Itens da Brisa" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Itens de Brisa")).toBeTruthy();
    await user.keyboard(" ");
    expect(screen.queryByText("Itens de Brisa")).toBeNull();
    expect(onExpandedRowIdsChange).toHaveBeenLastCalledWith(["1"]);
  });

  it("linha que abre: o conteúdo num bloco que acompanha a área que rola; o nome das linhas do detalhe sem peso", () => {
    const itens = (l: Loja) => <DataTable columns={colunas.slice(0, 2)} rows={[l]} getRowId={id} aria-label={`Itens de ${l.nome}`} />;
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} aria-label="Lojas" expandedRowContent={itens} defaultExpandedRowIds={["1"]} />);
    const detalhe = screen.getByRole("table", { name: "Itens de Lume Jardins" }).closest("td[id]");
    // o detalhe mede a área que rola (100cqi), não a tabela inteira
    const area = screen.getByRole("table", { name: "Lojas" }).parentElement;
    expect(pegos(/container-type|data-expandable\] > :has/)).toEqual([area]);
    expect(pegos(/detailBody$/)).toEqual([detalhe?.firstElementChild]);
    const css = readFileSync(join(import.meta.dirname, "../src/DataTable/DataTable.module.css"), "utf8");
    expect(/\.detailBody \{[^}]*position: sticky;[^}]*width: calc\(100cqi/.exec(css)).toBeTruthy();
    // só o nome das linhas de dentro perde o peso; o da linha aberta fica
    const semPeso = pegos(/\.detail tbody > tr > th$/);
    expect(semPeso.map((c) => c.textContent)).toEqual(["Lume Jardins"]);
    expect(detalhe?.contains(semPeso[0] ?? null)).toBe(true);
  });

  it("as regras da tabela de fora (coluna fixa, listras, véu, lista) não pegam a tabela do detalhe; o detalhe não conta nas listras", () => {
    const itens = (l: Loja) => <DataTable columns={colunas} rows={lojas} getRowId={id} aria-label={`Itens de ${l.nome}`} />;
    const { rerender } = render(
      <DataTable columns={colunas} rows={lojas} getRowId={id} aria-label="Lojas" selectable stickyHeader stickyFirstColumn striped highlightOnHover
        expandedRowContent={itens} defaultExpandedRowIds={["1"]} />,
    );
    const interna = () => screen.getByRole("table", { name: "Itens de Lume Jardins" });
    const fixa = pegos(/data-sticky-first-column/);
    expect(fixa.length).toBeGreaterThan(0);
    expect(fixa.filter((e) => interna().contains(e))).toEqual([]);
    // listras: a 1ª e a 3ª linha de dados (Ávila Centro e Lume Jardins, em ordem), a do detalhe fica de fora e não inverte as seguintes
    const listradas = new Set(pegos(/data-striped/).map((c) => c.closest("tr")));
    expect([...listradas].map((tr) => tr?.querySelector("th")?.textContent)).toEqual(["Ávila Centro", "Lume Jardins"]);
    const veu = pegos(/data-highlight-on-hover/);
    expect(veu.filter((e) => interna().contains(e) || e.closest("[data-detail]"))).toEqual([]);

    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} aria-label="Lojas" narrowLayout="list" expandedRowContent={itens} defaultExpandedRowIds={["1"]} />);
    const lista = pegos(/data-list\]/);
    expect(lista.length).toBeGreaterThan(0);
    expect(lista.filter((e) => interna().contains(e))).toEqual([]);
  });

  it("linha que abre: a chave é o id, não a posição, ao ordenar e ao trocar de página; controlado", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} pageSize={2} defaultSort={null} expandedRowContent={(l) => `Itens de ${l.nome}`} />);
    await user.click(screen.getByRole("button", { name: "Detalhes de Lume Jardins" }));
    await user.click(screen.getByRole("button", { name: "Loja" }));
    // Lume Jardins foi para a página 2: na 1, nenhuma aberta
    expect(nomes()).toEqual(["Ávila Centro", "Brisa"]);
    expect(screen.queryByText(/^Itens de/)).toBeNull();
    await user.click(screen.getByRole("button", { name: "Página 2" }));
    expect(screen.getByText("Itens de Lume Jardins").closest("tr")?.previousElementSibling?.textContent).toContain("Lume Jardins");

    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} expandedRowContent={(l) => `Itens de ${l.nome}`} expandedRowIds={["4"]} onExpandedRowIdsChange={() => undefined} />);
    expect(screen.getAllByText(/^Itens de/).map((c) => c.textContent)).toEqual(["Itens de Lume Orla"]);
    await user.click(screen.getByRole("button", { name: "Detalhes de Brisa" }));
    expect(screen.getAllByText(/^Itens de/)).toHaveLength(1);
  });

  it("linha que abre em lista: a seta na ficha e o detalhe embaixo dela, com papéis de tabela", async () => {
    const user = userEvent.setup();
    const { container } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} narrowLayout="list" selectable aria-label="Lojas" expandedRowContent={(l) => `Itens de ${l.nome}`} />);
    await user.click(screen.getByRole("button", { name: "Detalhes de Brisa" }));
    const detalhe = screen.getByText("Itens de Brisa").closest("td") as HTMLElement;
    expect(detalhe.closest("tr")?.getAttribute("role")).toBe("row");
    expect(detalhe.closest("tr")?.hasAttribute("data-detail")).toBe(true);
    await semViolacoes(container);
  });

  it("linhas por página: seletor, contagem com números em pt-BR e a página da primeira linha à vista", async () => {
    const user = userEvent.setup();
    const muitas = Array.from({ length: 1200 }, (_, i) => ({ id: String(i + 1), nome: `Loja ${String(i + 1)}`, cidade: "Fortaleza", vendas: i }));
    const onPageSizeChange = vi.fn();
    const onPageChange = vi.fn();
    const { container } = render(
      <DataTable columns={colunas} rows={muitas} getRowId={id} pageSizeOptions={[25, 50, 100]} defaultPage={41} onPageSizeChange={onPageSizeChange} onPageChange={onPageChange} aria-label="Lojas" />,
    );
    expect(screen.getByText("1.001–1.025 de 1.200")).toBeTruthy();
    expect(screen.getAllByRole("rowheader")).toHaveLength(25);
    const seletor = screen.getByRole("combobox", { name: "Linhas por página" });
    expect((seletor as HTMLInputElement).value).toBe("25");
    await semViolacoes(container);
    await user.click(seletor);
    await user.click(screen.getByRole("option", { name: "100" }));
    expect(onPageSizeChange).toHaveBeenLastCalledWith(100);
    // a linha 1.001 estava no começo: agora é a página 11 (1.001–1.100)
    expect(onPageChange).toHaveBeenLastCalledWith(11);
    expect(screen.getByText("1.001–1.100 de 1.200")).toBeTruthy();
    expect(nomes()[0]).toBe("Loja 1001");
  });

  it("linhas por página: com uma página só o seletor fica; manual avisa e não corta; controlado", async () => {
    const user = userEvent.setup();
    const onPageSizeChange = vi.fn();
    const onPageChange = vi.fn();
    const { rerender } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} pageSizeOptions={[2, 10]} defaultPageSize={10} />);
    expect(screen.getByText("1–4 de 4")).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Linhas por página" })).toBeTruthy();

    rerender(<DataTable columns={colunas} rows={lojas.slice(0, 2)} getRowId={id} manual total={40} pageSize={2} page={3} pageSizeOptions={[2, 10]} onPageSizeChange={onPageSizeChange} onPageChange={onPageChange} />);
    expect(screen.getByText("5–6 de 40")).toBeTruthy();
    await user.click(screen.getByRole("combobox", { name: "Linhas por página" }));
    await user.click(screen.getByRole("option", { name: "10" }));
    expect(onPageSizeChange).toHaveBeenLastCalledWith(10);
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    // controlado: o pai não trocou, segue em 2
    expect(screen.getByText("5–6 de 40")).toBeTruthy();
    expect(nomes()).toEqual(["Lume Jardins", "Ávila Centro"]);
  });

  it("linhas por página fora das opções: o tamanho entra no seletor, na ordem", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} pageSizeOptions={[25, 50]} defaultPageSize={3} />);
    const seletor = screen.getByRole("combobox", { name: "Linhas por página" });
    expect((seletor as HTMLInputElement).value).toBe("3");
    expect(screen.getByText("1–3 de 4")).toBeTruthy();
    await user.click(seletor);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["3", "25", "50"]);
    await user.click(screen.getByRole("option", { name: "25" }));
    expect(screen.getByText("1–4 de 4")).toBeTruthy();
    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} pageSizeOptions={[2, 10]} pageSize={4} onPageSizeChange={() => undefined} />);
    expect(screen.getByRole<HTMLInputElement>("combobox", { name: "Linhas por página" }).value).toBe("4");
  });

  it("coluna com width: a largura vale como mínimo e o campo da célula não a alarga; a sem width não muda", () => {
    const [nome] = colunas;
    const comLargura: DataTableColumn<Loja>[] = [...(nome ? [nome] : []), { key: "cidade", title: "Cidade", width: 96, render: (l) => <input aria-label={`Cidade de ${l.nome}`} defaultValue={l.cidade} /> }];
    render(<DataTable columns={comLargura} rows={lojas.slice(0, 1)} getRowId={id} />);
    const th = screen.getByRole("columnheader", { name: "Cidade" });
    expect([th.style.width, th.style.minWidth]).toEqual(["calc(96 * var(--cf-px, 1px))", "calc(96 * var(--cf-px, 1px))"]);
    expect(screen.getByLabelText("Cidade de Lume Jardins").closest("td")?.hasAttribute("data-fixed-width")).toBe(true);
    expect(screen.getByRole("rowheader").hasAttribute("data-fixed-width")).toBe(false);
    // a regra que zera a largura natural do <input> nessas células; na ficha do celular ela volta (lá não há coluna)
    const css = readFileSync(join(import.meta.dirname, "../src/DataTable/DataTable.module.css"), "utf8");
    expect(css).toMatch(/\[data-fixed-width\] input:not\(\[type="checkbox"\], \[type="radio"\]\) \{\s+inline-size: 0;/);
    expect(css).toMatch(/\[data-fixed-width\] input:not\(\[type="checkbox"\], \[type="radio"\]\) \{\s+inline-size: auto;/);
    // o mesmo com o texto de uma linha: na tabela não alarga a coluna; na ficha, quebra e aparece inteiro
    expect(css).toMatch(/\[data-fixed-width\] \[data-truncate\] \{\s+inline-size: 0;\s+min-inline-size: 100%;/);
    expect(css).toMatch(/\.root\[data-list\][^{]+\[data-truncate\] \{[^}]+white-space: normal;/);
  });

  it("coluna com wrap: só as células dela quebram a linha", () => {
    render(<DataTable columns={colunas.map((c) => (c.key === "cidade" ? { ...c, wrap: true } : c))} rows={lojas.slice(0, 1)} getRowId={id} />);
    const css = readFileSync(join(import.meta.dirname, "../src/DataTable/DataTable.module.css"), "utf8");
    expect(css).toMatch(/tbody > tr > \[data-wrap\] \{\s+white-space: normal;/);
    const quebram = document.querySelectorAll("[data-wrap]");
    expect([...quebram].map((c) => c.textContent)).toEqual([lojas[0]?.cidade]);
  });

  it("verticalAlign: no alto só quando se pede", () => {
    const { rerender } = render(<DataTable columns={colunas} rows={lojas.slice(0, 1)} getRowId={id} />);
    expect(document.querySelector("[data-align-top]")).toBeNull();
    rerender(<DataTable columns={colunas} rows={lojas.slice(0, 1)} getRowId={id} verticalAlign="top" />);
    expect(document.querySelector("[data-align-top]")?.tagName).toBe("TBODY");
    const css = readFileSync(join(import.meta.dirname, "../src/DataTable/DataTable.module.css"), "utf8");
    expect(css).toMatch(/\[data-align-top\] \{\s+vertical-align: top;/);
  });

  it("coluna com wrap: vale também para a primeira, que é o cabeçalho da linha", () => {
    render(<DataTable columns={colunas.map((c, i) => (i === 0 ? { ...c, wrap: true } : c))} rows={lojas.slice(0, 1)} getRowId={id} />);
    expect(document.querySelector("[data-wrap]")).toBe(screen.getByRole("rowheader"));
  });
});
