import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button, FilterBar, FormFooter, MasterDetail, SearchInput } from "../src";
import { semViolacoes } from "./setup";

// o useMediaQuery guarda cada consulta: a resposta muda avisando quem ouve
let estreita = false;
const ouvintes = new Set<() => void>();
beforeEach(() => {
  vi.stubGlobal("matchMedia", (media: string) => ({
    get matches() { return estreita && media.includes("max-width: 599px"); },
    media,
    addEventListener: (_: string, f: () => void) => ouvintes.add(f),
    removeEventListener: (_: string, f: () => void) => ouvintes.delete(f),
  }));
});
afterEach(() => {
  estreita = false;
  vi.unstubAllGlobals();
});

describe("FilterBar", () => {
  const barra = (count: number, onClear = vi.fn()) => <FilterBar search={<SearchInput />} count={count} onClear={onClear}><button>Situação</button></FilterBar>;

  it("larga: filtros em linha; limpar só com filtro aplicado", async () => {
    const limpar = vi.fn();
    const { container, rerender } = render(barra(0, limpar));
    expect(screen.getByRole("button", { name: "Situação" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Limpar" })).toBeNull();
    rerender(barra(2, limpar));
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(limpar).toHaveBeenCalledOnce();
    await semViolacoes(container);
  });

  it("sem ação de verdade (null), a barra é a de sempre", () => {
    const { container } = render(<FilterBar search={<SearchInput />} actions={null}><button>Situação</button></FilterBar>);
    expect(container.firstElementChild?.hasAttribute("data-with-actions")).toBe(false);
  });

  it("stacked: os filtros descem para a segunda linha também sem ações; a barra estreita e a sem filtro não mudam", () => {
    const duasLinhas = (filtros?: ReactNode) => {
      const { container, unmount } = render(<FilterBar stacked search={<SearchInput />}>{filtros}</FilterBar>);
      const barra = container.firstElementChild;
      const tem = [barra?.hasAttribute("data-with-actions"), !!barra?.querySelector(":scope > [aria-hidden]")];
      unmount();
      return tem;
    };
    const filtro = <button>Situação</button>;
    expect(duasLinhas(filtro)).toEqual([true, true]);
    expect(duasLinhas()).toEqual([false, false]);
    estreita = true;
    expect(duasLinhas(filtro)).toEqual([false, false]);
  });

  it("estreita: o botão com a contagem abre os filtros na folha", async () => {
    estreita = true;
    const { baseElement } = render(barra(2));
    expect(screen.queryByRole("button", { name: "Situação" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Filtros (2)" }));
    const folha = await screen.findByRole("dialog", { name: "Filtros" });
    expect(within(folha).getByRole("button", { name: "Situação" })).toBeTruthy();
    expect(within(folha).getByRole("button", { name: "Aplicar" })).toBeTruthy();
    await semViolacoes(baseElement);
  });

  it("só a folha, sem filtro em linha: o botão fica em qualquer largura", async () => {
    const { container } = render(<FilterBar search={<SearchInput />} count={1} onClear={vi.fn()} sheet={<button>Documento</button>} />);
    expect(container.firstElementChild?.hasAttribute("data-narrow")).toBe(true);
    // o limpar fica na folha, com os filtros
    expect(screen.queryByRole("button", { name: "Limpar" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Filtros (1)" }));
    const folha = within(await screen.findByRole("dialog", { name: "Filtros" }));
    expect(folha.getByRole("button", { name: "Documento" })).toBeTruthy();
    expect(folha.getByRole("button", { name: "Limpar" })).toBeTruthy();
  });
});

describe("FormFooter", () => {
  it("avisa e mostra os botões", async () => {
    const { container } = render(<FormFooter><Button>Salvar</Button></FormFooter>);
    expect(screen.getByRole("status").textContent).toBe("Alterações não salvas");
    expect(screen.getByRole("button", { name: "Salvar" })).toBeTruthy();
    await semViolacoes(container);
  });
});

describe("MasterDetail", () => {
  function Lojas() {
    const [aberta, setAberta] = useState(false);
    return (
      <MasterDetail opened={aberta} onBack={() => setAberta(false)} title="Lume" list={<button onClick={() => setAberta(true)}>Abrir</button>}>
        <input aria-label="Nome" />
      </MasterDetail>
    );
  }

  it("larga: sem voltar, e o foco fica na lista", async () => {
    const { container } = render(<Lojas />);
    const item = screen.getByRole("button", { name: "Abrir" });
    item.focus();
    fireEvent.click(item);
    expect(screen.getByRole("heading", { name: "Lume" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Voltar" })).toBeNull();
    expect(document.activeElement).toBe(item);
    await semViolacoes(container);
  });

  it("estreita: o foco vai ao detalhe e volta ao item; o que se digitou fica", () => {
    estreita = true;
    render(<Lojas />);
    const item = screen.getByRole("button", { name: "Abrir" });
    item.focus();
    fireEvent.click(item);
    expect(document.activeElement?.contains(screen.getByRole("heading", { name: "Lume" }))).toBe(true);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Orla" } });
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(document.activeElement).toBe(item);
    expect(screen.getByLabelText<HTMLInputElement>("Nome").value).toBe("Orla");
  });

  it.each([["B", "C"], ["C", "B"]])("estreita: %s saiu da lista enquanto estava aberta; ao voltar, o foco vai a %s", (sai, fica) => {
    estreita = true;
    function Fila() {
      const [aberta, setAberta] = useState<string | null>(null);
      const [itens, setItens] = useState(["A", "B", "C"]);
      return (
        <MasterDetail opened={aberta !== null} onBack={() => setAberta(null)} title={aberta} list={<ul>{itens.map((i) => <li key={i}><button onClick={() => setAberta(i)}>{i}</button></li>)}</ul>}>
          <button onClick={() => setItens(itens.filter((i) => i !== aberta))}>Concluir</button>
        </MasterDetail>
      );
    }
    render(<Fila />);
    screen.getByRole("button", { name: sai }).focus();
    fireEvent.click(screen.getByRole("button", { name: sai }));
    fireEvent.click(screen.getByRole("button", { name: "Concluir" }));
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: fica }));
  });
});
