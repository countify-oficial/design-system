import { act, createEvent, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { PAGE_TAB_DRAG_TYPE, PageTabs, SplitView, type SplitSide } from "../src";
import { semViolacoes } from "./setup";

// o jsdom não põe clientX nem dataTransfer nos eventos de arrastar e mede tudo zero: x = -1 é a metade do começo
function arrasto(tipo: "dragEnter" | "dragOver" | "dragLeave" | "drop", el: Element, x: number, dados: Record<string, string>) {
  const evento = createEvent[tipo](el);
  Object.defineProperty(evento, "clientX", { value: x });
  Object.defineProperty(evento, "dataTransfer", { value: { types: Object.keys(dados), getData: (t: string) => dados[t] ?? "", dropEffect: "" } });
  fireEvent(el, evento);
}

describe("SplitView", () => {
  it("uma tela: só o painel com lado aparece; os outros ficam montados e escondidos", () => {
    render(
      <SplitView>
        <SplitView.Pane key="a" side="start">Usuários</SplitView.Pane>
        <SplitView.Pane key="b">Empresas</SplitView.Pane>
      </SplitView>,
    );
    expect(screen.getByText("Usuários").hidden).toBe(false);
    expect(screen.getByText("Empresas").hidden).toBe(true);
    expect(screen.queryByRole("separator")).toBeNull();
  });

  it("zoom: só o painel que pediu muda; 100% não põe nada", () => {
    render(
      <SplitView>
        <SplitView.Pane key="a" side="start" zoom={1.25}>Usuários</SplitView.Pane>
        <SplitView.Pane key="b" side="end" zoom={1}>Empresas</SplitView.Pane>
      </SplitView>,
    );
    expect(screen.getByText("Usuários").style.zoom).toBe("1.25");
    expect(screen.getByText("Empresas").style.zoom).toBe("");
  });

  it("preview: as duas metades mostram o que iria em cada lado", () => {
    render(
      <SplitView preview={{ start: "Empresas", end: "Usuários" }}>
        <SplitView.Pane key="a" side="start">Tela</SplitView.Pane>
      </SplitView>,
    );
    expect(document.querySelector('[data-preview] [data-side="start"]')?.textContent).toBe("Empresas");
    expect(document.querySelector('[data-preview] [data-side="end"]')?.textContent).toBe("Usuários");
  });

  it("duas telas: a alça muda a largura pelas setas, e clicar no outro lado o põe em foco", async () => {
    const user = userEvent.setup();
    const ativar = vi.fn();
    const { container } = render(
      <SplitView defaultSize={50}>
        <SplitView.Pane key="a" side="start" focused aria-label="Usuários" role="region">
          <button type="button">Convidar</button>
        </SplitView.Pane>
        <SplitView.Pane key="b" side="end" onActivate={ativar} aria-label="Empresas" role="region">
          <button type="button">Nova empresa</button>
        </SplitView.Pane>
      </SplitView>,
    );
    expect(screen.getByRole("region", { name: "Usuários" }).hasAttribute("data-focused")).toBe(true);
    const alca = screen.getByRole("separator", { name: "Redimensionar painéis" });
    alca.focus();
    await user.keyboard("{ArrowRight}");
    expect(alca.getAttribute("aria-valuenow")).toBe("55");
    await user.keyboard("{End}");
    expect(alca.getAttribute("aria-valuenow")).toBe("75");
    await user.click(screen.getByRole("button", { name: "Nova empresa" }));
    expect(ativar).toHaveBeenCalled();
    await semViolacoes(container);
  });

  it("arrastando uma aba, as metades aparecem e o solto diz o lado e a aba", () => {
    const soltou = vi.fn<(lado: SplitSide, aba: string) => void>();
    const { container } = render(
      <SplitView dropType={PAGE_TAB_DRAG_TYPE} onDrop={soltou}>
        <SplitView.Pane key="a" side="start">Usuários</SplitView.Pane>
      </SplitView>,
    );
    const raiz = container.firstElementChild as HTMLElement;
    const dados = { [PAGE_TAB_DRAG_TYPE]: "aba-2" };
    arrasto("dragEnter", raiz, -1, dados);
    arrasto("dragOver", raiz, -1, dados);
    const metades = container.querySelectorAll("[aria-hidden][data-side]");
    expect(metades).toHaveLength(2);
    expect(metades[0]?.hasAttribute("data-over")).toBe(true);
    arrasto("drop", raiz, 1, dados);
    expect(soltou).toHaveBeenCalledWith("end", "aba-2");
    expect(container.querySelectorAll("[aria-hidden][data-side]")).toHaveLength(0);
  });

  it("outro arrasto (um arquivo, um texto) não mostra as metades", () => {
    const { container } = render(
      <SplitView dropType={PAGE_TAB_DRAG_TYPE} onDrop={vi.fn()}>
        <SplitView.Pane key="a" side="start">Usuários</SplitView.Pane>
      </SplitView>,
    );
    arrasto("dragEnter", container.firstElementChild as HTMLElement, -1, { "text/plain": "oi" });
    expect(container.querySelectorAll("[aria-hidden][data-side]")).toHaveLength(0);
  });

  it("a aba com value leva quem é no arrasto, mesmo sem reordenar", () => {
    function Abas() {
      const [, setX] = useState(0);
      return (
        <PageTabs>
          <PageTabs.Tab href="#a" label="Usuários" value="aba-1" paired onClick={() => setX(1)} />
        </PageTabs>
      );
    }
    render(<Abas />);
    const li = screen.getByRole("link", { name: "Usuários" }).closest("li") as HTMLLIElement;
    expect(li.draggable).toBe(true);
    expect(li.hasAttribute("data-paired")).toBe(true);
    const setData = vi.fn();
    fireEvent.dragStart(li, { dataTransfer: { setData, effectAllowed: "" } });
    expect(setData).toHaveBeenCalledWith(PAGE_TAB_DRAG_TYPE, "aba-1");
  });
  it("o arrasto que acaba fora das metades (dragend no documento) tira as metades", () => {
    const { container } = render(
      <SplitView dropType={PAGE_TAB_DRAG_TYPE} onDrop={vi.fn()}>
        <SplitView.Pane key="a" side="start">Usuários</SplitView.Pane>
      </SplitView>,
    );
    arrasto("dragEnter", container.firstElementChild as HTMLElement, -1, { [PAGE_TAB_DRAG_TYPE]: "aba-2" });
    expect(container.querySelectorAll("[aria-hidden][data-side]")).toHaveLength(2);
    fireEvent.dragEnd(document);
    expect(container.querySelectorAll("[aria-hidden][data-side]")).toHaveLength(0);
  });

  it("os onDragEnter, onDragOver e onDragLeave de quem usa também são chamados", () => {
    const entrou = vi.fn();
    const passou = vi.fn();
    const saiu = vi.fn();
    const { container } = render(
      <SplitView dropType={PAGE_TAB_DRAG_TYPE} onDrop={vi.fn()} onDragEnter={entrou} onDragOver={passou} onDragLeave={saiu}>
        <SplitView.Pane key="a" side="start">Usuários</SplitView.Pane>
      </SplitView>,
    );
    const raiz = container.firstElementChild as HTMLElement;
    const dados = { [PAGE_TAB_DRAG_TYPE]: "aba-2" };
    arrasto("dragEnter", raiz, -1, dados);
    arrasto("dragOver", raiz, -1, dados);
    expect(entrou).toHaveBeenCalledOnce();
    expect(passou).toHaveBeenCalledOnce();
    expect(container.querySelector("[aria-hidden][data-over]")).not.toBeNull();
    arrasto("dragLeave", raiz, -1, dados);
    expect(saiu).toHaveBeenCalledOnce();
    expect(container.querySelectorAll("[aria-hidden][data-side]")).toHaveLength(0);
  });

  it("dividida, mede de novo a altura quando o que está acima muda de tamanho", () => {
    const avisos: ResizeObserverCallback[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(avisar: ResizeObserverCallback) {
          avisos.push(avisar);
        }
        observe() {}
        disconnect() {}
      },
    );
    const topo = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 0, 0));
    try {
      const { container } = render(
        <SplitView>
          <SplitView.Pane key="a" side="start">Usuários</SplitView.Pane>
          <SplitView.Pane key="b" side="end">Empresas</SplitView.Pane>
        </SplitView>,
      );
      const raiz = container.firstElementChild as HTMLElement;
      expect(raiz.style.getPropertyValue("--split-height")).toBe(`${window.innerHeight}px`);
      // a faixa de abas ganhou a barra de rolagem: a área desce 100
      topo.mockReturnValue(new DOMRect(0, 100, 0, 0));
      act(() => avisos.forEach((a) => a([], {} as ResizeObserver)));
      expect(raiz.style.getPropertyValue("--split-height")).toBe(`${window.innerHeight - 100}px`);
    } finally {
      topo.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("Alt + seta muda a aba de lugar e o foco fica nela", async () => {
    const user = userEvent.setup();
    function Abas() {
      const [abas, setAbas] = useState(["Usuários", "Empresas", "Contabilistas"]);
      return (
        <PageTabs
          onReorder={(de, para) => {
            // o navegador tira o foco da aba que muda de lugar na lista; o jsdom não, então o teste tira
            (document.activeElement as HTMLElement).blur();
            const novas = [...abas];
            novas.splice(para, 0, ...novas.splice(de, 1));
            setAbas(novas);
          }}
        >
          {abas.map((a) => (
            <PageTabs.Tab key={a} href={`#${a}`} label={a} />
          ))}
        </PageTabs>
      );
    }
    render(<Abas />);
    const nomes = () => screen.getAllByRole("link").map((l) => l.textContent);
    const empresas = screen.getByRole("link", { name: "Empresas" });
    empresas.focus();
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(nomes()).toEqual(["Usuários", "Contabilistas", "Empresas"]);
    await waitFor(() => expect(document.activeElement).toBe(empresas));
    await user.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    await waitFor(() => expect(document.activeElement).toBe(empresas));
    await user.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    expect(nomes()).toEqual(["Empresas", "Usuários", "Contabilistas"]);
    await waitFor(() => expect(document.activeElement).toBe(empresas));
  });
});
