import { render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Badge, Button, DataTable, MasterDetail, PageHeader, SearchInput, Select, Switch, Tabs, TextInput, Tree, type DataTableColumn } from "../src";
import { semViolacoes } from "./setup";

// o Vitest não monta os CSS Modules: as regras são lidas do arquivo
const css = (arquivo: string) => readFileSync(join(import.meta.dirname, "../src", arquivo), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const regra = (arquivo: string, seletor: string) => {
  const s = css(arquivo);
  const i = s.indexOf(`${seletor} {`);
  return i < 0 ? null : s.slice(i, s.indexOf("}", i));
};

describe("Switch", () => {
  it("sem rótulo: só o trilho, em linha (sem a posição do rótulo, que o empurraria para o fim)", () => {
    const { container } = render(<Switch aria-label="Ativo" />);
    expect(container.firstElementChild?.hasAttribute("data-label-position")).toBe(false);
    expect(regra("Switch/Switch.module.css", ".root:not([data-label-position])")).toMatch(/display: inline-flex/);
    render(<Switch label="Ativo" labelPosition="right" />);
    expect(screen.getByText("Ativo").closest("[data-label-position]")?.getAttribute("data-label-position")).toBe("right");
  });
});

describe("PillsInput, Combobox, Card e Tabs", () => {
  it("PillsInput: a linha única tem a altura dos outros campos; o campo não força uma linha vazia", () => {
    expect(regra("PillsInput/PillsInput.module.css", ".root")).toMatch(/padding: calc\(\(var\(--input-height\) - var\(--_field\)\) \/ 2\)/);
    expect(regra("PillsInput/PillsInput.module.css", ".field")).toMatch(/min-width: var\(--cf-space-8\);/);
    expect(regra("PillsInput/PillsInput.module.css", ".section")).toMatch(/height: var\(--_field\)/);
  });

  it("Combobox: a descrição da opção em até 2 linhas", () => {
    expect(regra("Combobox/Combobox.module.css", ".optionDescription")).toMatch(/-webkit-line-clamp: 2/);
  });

  it("Card: abaixo de 768, o recuo (e a margem das seções) para em 16", () => {
    expect(css("Card/Card.module.css")).toMatch(/@media \(max-width: 767px\) \{\s*\.root \{\s*--_padding: calc\(min\(var\(--card-padding\), var\(--cf-space-4\)\) - var\(--paper-line-excess\)\)/);
    expect(regra("Card/Card.module.css", ".section")).toMatch(/calc\(-1 \* var\(--_padding\)\)/);
  });

  it("Tabs chips com bleed: abaixo de 600, de uma borda à outra da tela", () => {
    expect(css("Tabs/Tabs.module.css")).toMatch(/@media \(max-width: 599px\) \{\s*\.list\[data-variant="chips"\]\[data-bleed\] \{[^}]*margin-inline: calc\(-1 \* var\(--main-gutter, var\(--cf-gutter-mobile\)\)\)/);
  });
});

describe("Input só leitura", () => {
  it("o readOnly de quem usa marca a caixa; o do Select (só para abrir a lista) não", () => {
    render(<><TextInput label="Código" readOnly defaultValue="123" /><TextInput label="Nome" /><Select label="Loja" data={["Lume"]} /></>);
    const caixa = (nome: string) => screen.getByLabelText(nome).parentElement;
    expect(caixa("Código")?.hasAttribute("data-readonly")).toBe(true);
    expect(caixa("Nome")?.hasAttribute("data-readonly")).toBe(false);
    expect(screen.getByRole("combobox", { name: "Loja" }).hasAttribute("readonly")).toBe(true);
    expect(caixa("Loja")?.hasAttribute("data-readonly")).toBe(false);
    expect(regra("Input/Input.module.css", ".root[data-readonly]")).toMatch(/background-color: transparent/);
  });
});

describe("Tree", () => {
  it("sem filhos: data-flat; rightSection à direita; a seta só gira no nó aberto", async () => {
    const { container, rerender } = render(<Tree aria-label="Marcas" data={[{ value: "a", label: "Alfa", rightSection: <Badge>3</Badge> }, { value: "b", label: "Beta" }]} />);
    expect(container.querySelector("[role=tree]")?.hasAttribute("data-flat")).toBe(true);
    expect(within(screen.getByRole("treeitem", { name: /Alfa/ })).getByText("3")).toBeTruthy();
    await semViolacoes(container);
    rerender(<Tree aria-label="Marcas" data={[{ value: "a", label: "Alfa", children: [{ value: "a1", label: "Um" }] }]} />);
    expect(container.querySelector("[role=tree]")?.hasAttribute("data-flat")).toBe(false);
    const s = css("Tree/Tree.module.css");
    expect(s).not.toMatch(/(^|\n)\.chevron \{\s*rotate/);
    expect(s).toMatch(/\.node\[aria-expanded="true"\] > \.chevron \{\s*rotate: 90deg/);
    expect(s.match(/\.node\[data-drop="before"\]/g)).toHaveLength(1);
  });
});

describe("PageHeader e MasterDetail", () => {
  let estreita = false;
  beforeEach(() => {
    vi.stubGlobal("matchMedia", (media: string) => ({ matches: estreita && media.includes("max-width: 599px"), media, addEventListener: () => undefined, removeEventListener: () => undefined }));
  });
  afterEach(() => {
    estreita = false;
    vi.unstubAllGlobals();
  });

  it("PageHeader order 2: h2 do tamanho do título de tela", () => {
    render(<PageHeader order={2} title="Lume" />);
    const h = screen.getByRole("heading", { level: 2, name: "Lume" });
    expect(h.getAttribute("style")).toMatch(/--title-fz: var\(--cf-heading-screen-title-size\)/);
  });

  it("listHeader: acima da lista, e o título do item em h2 na linha ao lado", async () => {
    const md = (opened: boolean) => (
      <MasterDetail opened={opened} onBack={() => undefined} title="Lume" listHeader={<><SearchInput aria-label="Buscar" /><Button>Novo</Button></>} list={<p>lista</p>}>
        <p>detalhe</p>
      </MasterDetail>
    );
    const { container, rerender } = render(md(false));
    const raiz = container.firstElementChild;
    expect(raiz?.hasAttribute("data-with-list-header")).toBe(true);
    // sem item aberto, a linha do cabeçalho do item fica vazia (mesma altura do listHeader)
    expect(raiz?.children).toHaveLength(3);
    expect(raiz?.children[2]?.firstElementChild?.childElementCount).toBe(0);
    rerender(md(true));
    expect(screen.getByRole("heading", { level: 2, name: "Lume" })).toBeTruthy();
    expect(screen.getByRole("searchbox", { name: "Buscar" })).toBeTruthy();
    await semViolacoes(container);
    expect(css("MasterDetail/MasterDetail.module.css")).toMatch(/grid-template-areas:\s*"lh dh"\s*"list detail"/);
  });
});

describe("DataTable em lista", () => {
  interface Item { id: string; codigo: string; nome: string; qtd: number }
  const itens: Item[] = [{ id: "1", codigo: "789100", nome: "Caneca", qtd: 2 }];
  const colunas: DataTableColumn<Item>[] = [
    { key: "codigo", title: "Código de barras" },
    { key: "nome", title: "Produto" },
    { key: "qtd", title: "Quantidade", render: (r) => <input aria-label={`Quantidade de ${r.nome}`} defaultValue={r.qtd} />, stackWhenNarrow: true },
  ];

  it("narrowTitle: o título da ficha; a primeira coluna continua a primeira e ganha o nome dela; stackWhenNarrow marca a célula", async () => {
    const { container } = render(<DataTable aria-label="Itens" columns={colunas} rows={itens} getRowId={(r) => r.id} narrowLayout="list" narrowTitle={(r) => r.nome} />);
    const linha = screen.getAllByRole("row")[1];
    if (!linha) throw new Error("linha");
    expect(screen.getByRole("rowheader").textContent).toBe("Código de barras789100");
    expect(linha.lastElementChild?.hasAttribute("data-narrow-title")).toBe(true);
    expect(linha.lastElementChild?.textContent).toBe("Caneca");
    expect(screen.getByLabelText("Quantidade de Caneca").closest("td")?.hasAttribute("data-stack-narrow")).toBe(true);
    await semViolacoes(container);
    expect(css("DataTable/DataTable.module.css")).toMatch(/\.cellLabel,\s*\.narrowBar,\s*\.narrowTitle \{\s*display: none/);
  });

  it("sem narrowTitle, nada muda (sem a célula do título)", () => {
    render(<DataTable aria-label="Itens" columns={colunas} rows={itens} getRowId={(r) => r.id} narrowLayout="list" />);
    expect(document.querySelector("[data-narrow-title]")).toBeNull();
    expect(screen.getByRole("rowheader").textContent).toBe("789100");
  });
});

describe("revisão da 0.17", () => {
  it("Tabs chips: de borda a borda só com bleed, e nunca com grow", () => {
    const abas = (props: { bleed?: boolean; grow?: boolean }) => (
      <Tabs variant="chips" defaultValue="a">
        <Tabs.List aria-label="Abas" {...props}>
          <Tabs.Tab value="a">A</Tabs.Tab>
        </Tabs.List>
      </Tabs>
    );
    const { rerender } = render(abas({}));
    expect(screen.getByRole("tablist").hasAttribute("data-bleed")).toBe(false);
    rerender(abas({ bleed: true }));
    expect(screen.getByRole("tablist").hasAttribute("data-bleed")).toBe(true);
    rerender(abas({ bleed: true, grow: true }));
    expect(screen.getByRole("tablist").hasAttribute("data-bleed")).toBe(false);
  });

  it("listHeader e rightSection vazios (false, '') não ligam o espaço deles", () => {
    const { container } = render(<MasterDetail opened={false} onBack={() => undefined} listHeader={false} list={<p>lista</p>}><p>detalhe</p></MasterDetail>);
    expect(container.firstElementChild?.hasAttribute("data-with-list-header")).toBe(false);
    render(<Tree aria-label="Marcas" data={[{ value: "a", label: "Alfa", rightSection: "" }]} classNames={{ rightSection: "lado" }} />);
    expect(document.querySelector(".lado")).toBeNull();
  });

  it("PageHeader com ajuda: um título só", () => {
    render(<PageHeader title="Lume" help="Ajuda da tela" />);
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });
});
