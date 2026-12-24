import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Table } from "../src";
import { semViolacoes } from "./setup";

describe("Table", () => {
  it("cabeçalho fixo, números à direita, ordenação com aria-sort", async () => {
    const ordenar = vi.fn();
    const { container } = render(
      <Table.ScrollContainer maxHeight={300} aria-label="Lojas">
        <Table stickyHeader stickyFirstColumn>
          <Table.Caption>Hoje</Table.Caption>
          <Table.Thead>
            <Table.Tr><Table.Th>Loja</Table.Th><Table.Th numeric sort="descending" onSort={ordenar}>Entradas</Table.Th></Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            <Table.Tr><Table.Th scope="row">Jardins</Table.Th><Table.Td numeric>1.102</Table.Td></Table.Tr>
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>,
    );
    const tabela = screen.getByRole("table");
    expect([tabela.hasAttribute("data-sticky-header"), tabela.hasAttribute("data-sticky-first-column")]).toEqual([true, true]);
    const th = screen.getByRole("columnheader", { name: "Entradas" });
    expect(th.getAttribute("aria-sort")).toBe("descending");
    fireEvent.click(screen.getByRole("button", { name: "Entradas" }));
    expect(ordenar).toHaveBeenCalled();
    expect(screen.getByRole("cell", { name: "1.102" }).hasAttribute("data-numeric")).toBe(true);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--table-max-height")).toBe("calc(300 * var(--cf-px, 1px))");
    await semViolacoes(container);
  });

  it("verticalSpacing muda o espaço acima e abaixo das células; sem ele vale o padrão do CSS", () => {
    const { rerender } = render(<Table verticalSpacing={2}><Table.Tbody><Table.Tr><Table.Td>1</Table.Td></Table.Tr></Table.Tbody></Table>);
    expect(screen.getByRole("table").style.getPropertyValue("--table-vertical-spacing")).toBe("var(--cf-space-2)");
    rerender(<Table><Table.Tbody><Table.Tr><Table.Td>1</Table.Td></Table.Tr></Table.Tbody></Table>);
    expect(screen.getByRole("table").style.getPropertyValue("--table-vertical-spacing")).toBe("");
  });

  it("a barra de lado que fica sobre o conteúdo ganha uma faixa; a que ocupa espaço, não; sem rolagem, nada", () => {
    const medidas = (scrollWidth: number, offsetHeight: number) => {
      const el = document.createElement("div");
      Object.defineProperties(el, { scrollWidth: { value: scrollWidth }, clientWidth: { value: 300 }, offsetHeight: { value: offsetHeight }, clientHeight: { value: 200 } });
      return el;
    };
    for (const [scrollWidth, offsetHeight, faixa] of [[600, 200, true], [600, 215, false], [300, 200, false]] as const) {
      let alvo: HTMLDivElement | null = null;
      const { unmount } = render(
        <Table.ScrollContainer
          aria-label="Lojas"
          ref={(el) => {
            alvo = el;
            if (el) for (const k of ["scrollWidth", "clientWidth", "offsetHeight", "clientHeight"] as const) Object.defineProperty(el, k, { configurable: true, value: medidas(scrollWidth, offsetHeight)[k] });
          }}
        >
          <Table><Table.Tbody><Table.Tr><Table.Td>Jardins</Table.Td></Table.Tr></Table.Tbody></Table>
        </Table.ScrollContainer>,
      );
      expect(alvo).not.toBeNull();
      expect(screen.getByLabelText("Lojas").hasAttribute("data-overlay-scrollbar"), `${scrollWidth} ${offsetHeight}`).toBe(faixa);
      unmount();
    }
  });
});
