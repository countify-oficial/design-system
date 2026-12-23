import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Tabs } from "../src";

afterEach(() => vi.restoreAllMocks());

// fileira de 200 de largura com abas de 100: cabem duas, e o lugar de cada uma muda com a rolagem
function abas(value: string) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.getAttribute("role") === "tablist") return new DOMRect(0, 0, 200, 44);
    const lista = this.parentElement as HTMLElement;
    return new DOMRect([...lista.children].indexOf(this) * 100 - lista.scrollLeft, 0, 100, 44);
  });
  return (
    <Tabs value={value} variant="chips">
      <Tabs.List>
        {["um", "dois", "tres", "quatro"].map((v) => <Tabs.Tab key={v} value={v}>{v}</Tabs.Tab>)}
      </Tabs.List>
    </Tabs>
  );
}

it("a aba aberta pelo valor inicial aparece inteira, e a fileira acompanha a troca", () => {
  const { rerender } = render(abas("quatro"));
  const lista = screen.getByRole("tablist");
  expect(lista.scrollLeft).toBe(200);
  rerender(abas("tres")); // já está à vista: não rola
  expect(lista.scrollLeft).toBe(200);
  rerender(abas("um"));
  expect(lista.scrollLeft).toBe(0);
});
