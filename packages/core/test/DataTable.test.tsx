import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, DataTable, type DataTableColumn } from "../src";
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

describe("DataTable", () => {
  it("cabeçalho de linha, números no formato do idioma, vazio vira traço, legenda e axe", async () => {
    const { container } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} caption="Hoje" />);
    expect(screen.getByRole("table", { name: "Hoje" })).toBeTruthy();
    expect(nomes()).toEqual(["Lume Jardins", "Ávila Centro", "Brisa", "Lume Orla"]);
    const jardins = screen.getByRole("row", { name: /^Lume Jardins/ });
    expect(within(jardins).getByRole("cell", { name: "1.520" }).hasAttribute("data-numeric")).toBe(true);
    expect(within(screen.getByRole("row", { name: /^Brisa/ })).getByRole("cell", { name: "—" })).toBeTruthy();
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

  it("ordena ao clicar: texto em pt-BR (Á com o A), números de verdade, vazios no fim nos dois sentidos", () => {
    const onSortChange = vi.fn();
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} onSortChange={onSortChange} />);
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
    render(<DataTable columns={colunas} rows={lojas} getRowId={id} pageSize={3} onPageChange={onPageChange} />);
    expect(nomes()).toEqual(["Lume Jardins", "Ávila Centro", "Brisa"]);
    expect(screen.getByText("1–3 de 4")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Página 2" }));
    expect(nomes()).toEqual(["Lume Orla"]);
    expect(screen.getByText("4–4 de 4")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Loja" }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    expect(nomes()).toEqual(["Ávila Centro", "Brisa", "Lume Jardins"]);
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
    const { rerender } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} selectable selectedIds={["2"]} onSelectedIdsChange={() => undefined} actions="Mover" />);
    expect(screen.getByRole("toolbar").textContent).toBe("1 selecionadaMover");
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Selecionar Ávila Centro" }).checked).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: "Selecionar Brisa" }));
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Selecionar Brisa" }).checked).toBe(false);
    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} selectable selectedIds={[]} onSelectedIdsChange={() => undefined} actions="Mover" />);
    expect(screen.getByRole("toolbar").textContent).toBe("Mover");
    await waitFor(() => expect(screen.queryByRole("toolbar")).toBeNull());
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

  it("em lista: papéis de tabela, nome da coluna na célula, ordenar e selecionar todas em cima", async () => {
    const { container } = render(
      <DataTable columns={colunas.map((c) => ({ ...c, hideWhenNarrow: c.key === "cidade" }))} rows={lojas} getRowId={id} narrowLayout="list" selectable aria-label="Lojas" />,
    );
    expect(container.querySelector("tbody")?.getAttribute("role")).toBe("rowgroup");
    const jardins = screen.getByRole("row", { name: /Lume Jardins/ });
    expect(jardins.querySelector("[data-hide-narrow]")?.textContent).toContain("Fortaleza");
    expect(jardins.lastElementChild?.textContent).toBe("Vendas1.520");
    const ordenar = screen.getByRole("combobox", { name: "Ordenar por" });
    fireEvent.change(ordenar, { target: { value: "descending:vendas" } });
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
    const detalhe = screen.getByRole("cell", { name: "Itens de Lume Jardins" });
    expect(detalhe.id).toBe(seta.getAttribute("aria-controls"));
    // a caixa, a seta e as três colunas
    expect(detalhe.getAttribute("colspan")).toBe("5");
    expect(seta.closest("tr")?.nextElementSibling).toBe(detalhe.closest("tr"));
    expect(screen.getByRole("row", { name: /Total/ }).children).toHaveLength(5);
    await semViolacoes(container);

    screen.getByRole("button", { name: "Itens da Brisa" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("cell", { name: "Itens de Brisa" })).toBeTruthy();
    await user.keyboard(" ");
    expect(screen.queryByRole("cell", { name: "Itens de Brisa" })).toBeNull();
    expect(onExpandedRowIdsChange).toHaveBeenLastCalledWith(["1"]);
  });

  it("linha que abre: a chave é o id, não a posição, ao ordenar e ao trocar de página; controlado", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} pageSize={2} expandedRowContent={(l) => `Itens de ${l.nome}`} />);
    await user.click(screen.getByRole("button", { name: "Detalhes de Lume Jardins" }));
    await user.click(screen.getByRole("button", { name: "Loja" }));
    // Lume Jardins foi para a página 2: na 1, nenhuma aberta
    expect(nomes()).toEqual(["Ávila Centro", "Brisa"]);
    expect(screen.queryByRole("cell", { name: /^Itens de/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Página 2" }));
    expect(screen.getByRole("cell", { name: "Itens de Lume Jardins" }).closest("tr")?.previousElementSibling?.textContent).toContain("Lume Jardins");

    rerender(<DataTable columns={colunas} rows={lojas} getRowId={id} expandedRowContent={(l) => `Itens de ${l.nome}`} expandedRowIds={["4"]} onExpandedRowIdsChange={() => undefined} />);
    expect(screen.getAllByRole("cell", { name: /^Itens de/ }).map((c) => c.textContent)).toEqual(["Itens de Lume Orla"]);
    await user.click(screen.getByRole("button", { name: "Detalhes de Brisa" }));
    expect(screen.getAllByRole("cell", { name: /^Itens de/ })).toHaveLength(1);
  });

  it("linha que abre em lista: a seta na ficha e o detalhe embaixo dela, com papéis de tabela", async () => {
    const user = userEvent.setup();
    const { container } = render(<DataTable columns={colunas} rows={lojas} getRowId={id} narrowLayout="list" selectable aria-label="Lojas" expandedRowContent={(l) => `Itens de ${l.nome}`} />);
    await user.click(screen.getByRole("button", { name: "Detalhes de Brisa" }));
    const detalhe = screen.getByRole("cell", { name: "Itens de Brisa" });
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
});
