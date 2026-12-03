import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { PAGE_TAB_DRAG_TYPE, PageTabs, SplitView, type SplitSide } from "../src";
import { semViolacoes } from "./setup";

// o jsdom não põe clientX nem dataTransfer nos eventos de arrastar e mede tudo zero: x = -1 é a metade do começo
function arrasto(tipo: "dragEnter" | "dragOver" | "drop", el: Element, x: number, dados: Record<string, string>) {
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
});
