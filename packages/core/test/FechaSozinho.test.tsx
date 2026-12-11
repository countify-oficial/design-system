import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, Drawer, Menu, PageHeader, Popover } from "../src";

describe("fechar sem clicar", () => {
  it("o ⋯ da página fecha quando o cursor sai do botão e do menu, e fica aberto enquanto está sobre o menu", async () => {
    const user = userEvent.setup();
    render(
      <PageHeader title="Camiseta">
        <PageHeader.More primary={<Button>Salvar</Button>}>
          <Menu.Item>Desfazer</Menu.Item>
        </PageHeader.More>
      </PageHeader>,
    );
    const botao = screen.getByRole("button", { name: "Mais ações" });
    await user.click(botao);
    const menu = await screen.findByRole("menu");
    // do botão para o menu: não fecha
    fireEvent.mouseLeave(botao);
    fireEvent.mouseEnter(menu);
    await new Promise((r) => setTimeout(r, 400));
    expect(screen.queryByRole("menu")).toBeTruthy();
    fireEvent.mouseLeave(menu);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("Popover com closeOnMouseLeave fecha ao sair; sem ele, fica", async () => {
    const user = userEvent.setup();
    const caso = (fecha: boolean) => (
      <Popover closeOnMouseLeave={fecha}>
        <Popover.Target>
          <Button>Filtro</Button>
        </Popover.Target>
        <Popover.Dropdown>conteúdo</Popover.Dropdown>
      </Popover>
    );
    const { unmount } = render(caso(true));
    await user.click(screen.getByRole("button", { name: "Filtro" }));
    fireEvent.mouseLeave(await screen.findByRole("dialog"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    unmount();
    render(caso(false));
    await user.click(screen.getByRole("button", { name: "Filtro" }));
    fireEvent.mouseLeave(await screen.findByRole("dialog"));
    await new Promise((r) => setTimeout(r, 400));
    expect(screen.queryByRole("dialog")).toBeTruthy();
  });

  it("a folha do Drawer fecha arrastada para baixo; um arrasto curto volta ao lugar, e o X não arrasta", () => {
    const fechar = vi.fn();
    render(<Drawer opened onClose={fechar} title="Filtros">x</Drawer>);
    const folha = screen.getByRole("dialog");
    Object.defineProperty(folha, "offsetHeight", { value: 400 });
    const titulo = screen.getByText("Filtros");
    fireEvent.pointerDown(titulo, { clientY: 100 });
    fireEvent.pointerMove(titulo, { clientY: 150 });
    expect(folha.style.translate).toContain("50px");
    fireEvent.pointerUp(titulo, { clientY: 150 });
    expect(folha.style.translate).toBe("");
    expect(fechar).not.toHaveBeenCalled();
    const x = folha.querySelector("button") as HTMLElement;
    fireEvent.pointerDown(x, { clientY: 100 });
    fireEvent.pointerUp(x, { clientY: 400 });
    expect(fechar).not.toHaveBeenCalled();
    fireEvent.pointerDown(titulo, { clientY: 100 });
    fireEvent.pointerMove(titulo, { clientY: 260 });
    fireEvent.pointerUp(titulo, { clientY: 260 });
    expect(fechar).toHaveBeenCalledTimes(1);
  });
});

describe("FilterBar só com a busca", () => {
  it("na tela estreita não mostra o botão Filtros quando não há filtro", async () => {
    const { FilterBar, FilterChip, SearchInput } = await import("../src");
    const estreita = vi.spyOn(window, "matchMedia").mockImplementation((q) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
    try {
      const { unmount } = render(<FilterBar search={<SearchInput aria-label="Buscar" />} />);
      expect(screen.queryByRole("button", { name: /Filtros/ })).toBeNull();
      unmount();
      render(
        <FilterBar search={<SearchInput aria-label="Buscar" />}>
          <FilterChip>Marca</FilterChip>
        </FilterBar>,
      );
      expect(screen.getByRole("button", { name: /Filtros/ })).toBeTruthy();
    } finally {
      estreita.mockRestore();
    }
  });
});
