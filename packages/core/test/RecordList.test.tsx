import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Activity, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button, MasterDetail, Menu, RecordList, SplitButton } from "../src";
import { semViolacoes } from "./setup";

const grupos = [
  { id: "ja", label: "Acabam em até 10 dias", items: [{ id: "a", title: "Aurora", end: "R$ 10,00", description: "Centro · 1001", descriptionEnd: "2 dias", selectLabel: "Nota 1001" }, { id: "b", title: "Gama", selectLabel: "Nota 1002" }] },
  { id: "vazio", label: "Sem ninguém", items: [] },
  { id: "folga", label: "Com folga", items: [{ id: "c", title: "Beta", selectLabel: "Nota 1003" }] },
];

function Tela({ onOpen = () => undefined }: { onOpen?: (id: string) => void }) {
  const [marcados, setMarcados] = useState<string[]>([]);
  return <RecordList aria-label="Notas" groups={grupos} active="b" onOpen={onOpen} selectedIds={marcados} onSelectedIdsChange={setMarcados} />;
}

describe("RecordList", () => {
  it("grupos com nome, o vazio some, e o aberto se anuncia", async () => {
    const { container } = render(<Tela />);
    expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(["Acabam em até 10 dias", "Com folga"]);
    expect(screen.getByRole("button", { current: true }).textContent).toContain("Gama");
    await semViolacoes(container);
  });

  it("uma parada no Tab, na linha aberta; as setas atravessam os grupos sem abrir", () => {
    const abrir = vi.fn();
    render(<Tela onOpen={abrir} />);
    const linhas = screen.getAllByRole("button");
    const [primeira, aberta, ultima] = linhas as [HTMLElement, HTMLElement, HTMLElement];
    expect(linhas.map((l) => l.tabIndex)).toEqual([-1, 0, -1]);
    aberta.focus();
    fireEvent.keyDown(aberta, { key: "ArrowDown" });
    expect(document.activeElement).toBe(ultima);
    fireEvent.keyDown(ultima, { key: "Home" });
    expect(document.activeElement).toBe(primeira);
    expect(abrir).not.toHaveBeenCalled();
    fireEvent.click(primeira);
    expect(abrir).toHaveBeenCalledWith("a");
  });

  it("marcar não abre, e a caixa tem o nome do registro", () => {
    const abrir = vi.fn();
    render(<Tela onOpen={abrir} />);
    const caixa = screen.getByRole("checkbox", { name: "Nota 1003" });
    fireEvent.click(caixa);
    expect((caixa as HTMLInputElement).checked).toBe(true);
    expect(abrir).not.toHaveBeenCalled();
  });

  it("a barra das marcadas diz quantas são e leva as ações", async () => {
    const { container } = render(<RecordList groups={grupos} onOpen={() => undefined} selectedIds={["a"]} onSelectedIdsChange={() => undefined} selectionLabel="1 marcada" selectionActions={<button>Responder</button>} selectionPosition="bottom" />);
    expect(screen.getByRole("status").textContent).toBe("1 marcada");
    expect(container.firstElementChild?.lastElementChild?.contains(screen.getByRole("button", { name: "Responder" }))).toBe(true);
    await semViolacoes(container);
  });

  it("sem ações, a barra só conta", () => {
    const { container } = render(<RecordList groups={grupos} onOpen={() => undefined} selectedIds={["a"]} onSelectedIdsChange={() => undefined} selectionLabel="1 marcada" />);
    expect(container.firstElementChild?.firstElementChild?.textContent).toBe("1 marcada");
  });

  it("a linha sem selectLabel não tem caixa, e continua abrindo", async () => {
    const abrir = vi.fn();
    const mista = [{ id: "g", items: [{ id: "a", title: "Aurora", selectLabel: "Nota 1001" }, { id: "b", title: "Gama" }] }];
    const { container } = render(<RecordList groups={mista} onOpen={abrir} selectedIds={[]} onSelectedIdsChange={() => undefined} />);
    expect(screen.getAllByRole("checkbox").map((c) => c.getAttribute("aria-label"))).toEqual(["Nota 1001"]);
    fireEvent.click(screen.getByRole("button", { name: "Gama" }));
    expect(abrir).toHaveBeenCalledWith("b");
    await semViolacoes(container);
  });

  it("sem onSelectedIdsChange não há caixas", () => {
    render(<RecordList groups={grupos} onOpen={() => undefined} />);
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});

describe("MasterDetail panel", () => {
  const painel = (chave: string) => (
    <MasterDetail variant="panel" opened onBack={() => undefined} title="Nota 1001" detailKey={chave} detailLabel="Nota 1001" list={<Tela />} footer={<button>Responder</button>}>
      <p>Produtos</p>
    </MasterDetail>
  );

  it("a barra fica fora da área que rola, e trocar de item recomeça a área", async () => {
    const { container, rerender } = render(painel("a"));
    const area = screen.getByRole("region", { name: "Nota 1001" });
    expect(area.contains(screen.getByRole("button", { name: "Responder" }))).toBe(false);
    rerender(painel("b"));
    expect(screen.getByRole("region", { name: "Nota 1001" })).not.toBe(area);
    await semViolacoes(container);
  });

  it("na tela estreita, o item que toma o lugar do outro aparece pelo começo; ao lado da lista, a página só volta se ele estiver cortado no alto", () => {
    const rolar = vi.fn();
    Element.prototype.scrollIntoView = rolar;
    const focar = vi.spyOn(HTMLElement.prototype, "focus");
    const { container, rerender } = render(painel("a"));
    screen.getByRole("region", { name: "Nota 1001" }).focus();
    focar.mockClear();
    rerender(painel("b"));
    expect(focar.mock.calls).toEqual([[{ preventScroll: true }]]);
    expect(rolar).not.toHaveBeenCalled();
    const lista = container.querySelector<HTMLElement>("[data-detail]")?.previousElementSibling;
    if (lista instanceof HTMLElement) lista.style.display = "none"; // o que o CSS faz na tela estreita
    rerender(painel("c"));
    expect(rolar.mock.calls).toEqual([[{ block: "start" }]]);
    expect(rolar.mock.contexts).toEqual([container.querySelector("[data-detail]")]);
    if (lista instanceof HTMLElement) lista.style.display = "";
    const alto = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, -193, 800, 420));
    rerender(painel("d"));
    expect(rolar).toHaveBeenCalledTimes(2);
    alto.mockRestore();
    focar.mockRestore();
  });

  it.each([
    { caso: "atrás do cabeçalho do app", area: 94, detalhe: 65, rola: true },
    { caso: "à vista, abaixo do cabeçalho", area: 94, detalhe: 114, rola: false },
    { caso: "acima da janela, sem área em volta", area: undefined, detalhe: -10, rola: true },
    { caso: "acima da janela, com a área também acima", area: -50, detalhe: -20, rola: true },
  ])("ao lado da lista, o item novo $caso", ({ area, detalhe, rola }) => {
    const rolar = vi.fn();
    Element.prototype.scrollIntoView = rolar;
    const tela = (chave: string) => (area === undefined ? painel(chave) : <div data-area="" style={{ overflowY: "auto" }}>{painel(chave)}</div>);
    const { rerender } = render(tela("a"));
    const alto = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return new DOMRect(0, this.matches("[data-area]") ? area : this.matches("[data-detail]") ? detalhe : -999, 800, 420);
    });
    rerender(tela("b"));
    alto.mockRestore();
    expect(rolar).toHaveBeenCalledTimes(rola ? 1 : 0);
  });

  it("os totais da lista ficam fora da área que rola, e só quando há", async () => {
    const tela = (totais?: string) => <MasterDetail variant="panel" opened={false} onBack={() => undefined} detailLabel="Nota" list={<Tela />} listFooter={totais} />;
    const { container, rerender } = render(tela("NF-e: 12"));
    const totais = screen.getByText("NF-e: 12");
    expect(totais.previousElementSibling?.contains(screen.getByRole("button", { name: /Aurora/ }))).toBe(true);
    await semViolacoes(container);
    rerender(tela());
    expect(screen.queryByText("NF-e: 12")).toBeNull();
  });

  it("avisa quando a área passa a caber um de cada vez", () => {
    const largura = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(700);
    const avisar = vi.fn();
    render(<MasterDetail variant="panel" opened={false} onBack={() => undefined} onNarrowChange={avisar} detailLabel="Nota" list="Notas" />);
    expect(avisar.mock.calls).toEqual([[true]]);
    largura.mockRestore();
  });

  it("escondida estreita e de volta larga (outra aba do programa), avisa", () => {
    const largura = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(700);
    const avisar = vi.fn();
    const aba = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <MasterDetail variant="panel" opened={false} onBack={() => undefined} onNarrowChange={avisar} detailLabel="Nota" list="Notas" />
      </Activity>
    );
    const { rerender } = render(aba("visible"));
    rerender(aba("hidden"));
    largura.mockReturnValue(1000);
    rerender(aba("visible"));
    expect(avisar.mock.calls).toEqual([[true], [false]]);
    largura.mockRestore();
  });

  it("o aviso que aparece acima encolhe o painel, e ao sumir o devolve", async () => {
    const topo = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => new DOMRect(0, screen.queryByRole("alert") ? 100 : 0, 0, 0));
    const tela = (aviso: boolean) => (
      <div>
        {aviso && <p role="alert">Não salvou</p>}
        {painel("a")}
      </div>
    );
    const { container, rerender } = render(tela(false));
    const altura = () => container.querySelector<HTMLElement>("[data-variant=panel]")?.style.getPropertyValue("--panel-height");
    expect(altura()).toBe(`${window.innerHeight}px`);
    rerender(tela(true));
    await waitFor(() => expect(altura()).toBe(`${window.innerHeight - 100}px`));
    rerender(tela(false));
    await waitFor(() => expect(altura()).toBe(`${window.innerHeight}px`));
    topo.mockRestore();
  });

  it("o foco que estava na barra continua no detalhe quando o item troca", () => {
    const { rerender } = render(painel("a"));
    const [responder, linha] = [screen.getByRole("button", { name: "Responder" }), screen.getByRole("button", { name: /Aurora/ })];
    responder.focus();
    responder.remove();
    rerender(painel("b"));
    expect(document.activeElement).toBe(screen.getByRole("region", { name: "Nota 1001" }));
    linha.focus();
    rerender(painel("c"));
    expect(document.activeElement).toBe(linha);
  });

  // no Safari, o botão clicado não recebe o foco
  it.each([{ comFoco: true }, { comFoco: false }])("a área escondida pelo CSS passa o foco ao detalhe; ao voltar, à linha aberta (clique com foco: $comFoco)", ({ comFoco }) => {
    function Notas() {
      const [aberta, setAberta] = useState(false);
      // o jsdom não aplica o CSS do componente: o estilo faz o que ele faz na área estreita
      return (
        <MasterDetail variant="panel" opened={aberta} onBack={() => setAberta(false)} title="Nota" detailLabel="Nota" styles={{ list: { display: aberta ? "none" : "block" }, detail: { display: aberta ? "block" : "none" } }} list={<RecordList groups={grupos} active={aberta ? "a" : undefined} onOpen={() => setAberta(true)} />}>
          <p>Produtos</p>
        </MasterDetail>
      );
    }
    render(<Notas />);
    const linha = screen.getByRole("button", { name: /Aurora/ });
    if (comFoco) linha.focus();
    fireEvent.click(linha);
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement?.contains(screen.getByRole("region", { name: "Nota" }))).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(document.activeElement).toBe(linha);
  });
});

describe("SplitButton", () => {
  // o Button.Group põe entre dois cheios uma linha de ponta a ponta, com quatro partes no seletor
  it("a divisória curta: a regra que tira a linha do grupo pesa mais que a dele", () => {
    const css = (arquivo: string) => readFileSync(join(import.meta.dirname, "../src", arquivo), "utf8");
    const peso = (seletor: string) => (seletor.match(/\.[a-z]|\[/gi) ?? []).length;
    const seletorDe = (texto: string, declaracao: string) => /([^{}]*)\{[^{}]*$/.exec(texto.slice(0, texto.indexOf(declaracao)))?.[1] ?? "";
    const doGrupo = seletorDe(css("Button/Button.module.css"), "box-shadow: inset var(--cf-border-thin) 0 0 0 var(--_on)");
    expect(peso(seletorDe(css("SplitButton/SplitButton.module.css"), "box-shadow: none"))).toBeGreaterThan(peso(doGrupo));
  });

  it("o principal age e o ⋯ abre as outras", async () => {
    const confirmar = vi.fn();
    const { container } = render(
      <SplitButton aria-label="Responder a nota" menuLabel="Outras respostas" menu={<Menu.Item>Desconhecimento</Menu.Item>}>
        <Button onClick={confirmar}>Confirmar</Button>
      </SplitButton>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(confirmar).toHaveBeenCalledOnce();
    await semViolacoes(container);
    fireEvent.click(screen.getByRole("button", { name: "Outras respostas" }));
    expect(await screen.findByRole("menuitem", { name: "Desconhecimento" })).toBeTruthy();
  });
});
