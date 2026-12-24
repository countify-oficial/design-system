import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { semViolacoes } from "@countify-oficial/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DateLanes, formatPeriod, type DateLane } from "../src";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 14, 9, 0));
});
afterEach(() => vi.useRealTimers());

const d = (dia: number, mes = 11) => new Date(2026, mes, dia);
const raias: DateLane[] = [
  {
    id: "preco",
    label: "Preço",
    bars: [
      { id: 1, start: null, end: d(19), title: "12,99" },
      { id: 2, start: d(20), end: null, title: "13,49 se aprovado", color: "warn", variant: "dashed" },
      // antes do que está à vista: não aparece
      { id: 3, start: d(1), end: d(5), title: "11,99" },
    ],
  },
  { id: "promocao", label: "Promoção", bars: [{ id: 1, start: d(14), end: d(24), title: "10,99 · −15%", color: "up", variant: "outline" }] },
  {
    id: "mudancas",
    label: "Mudanças",
    marks: [
      { id: 1, date: d(11), title: "12,99 · Sistema" },
      { id: 2, date: d(14, 11), title: "Promoção · Ana Souza" },
      { id: 3, date: new Date(2026, 11, 14, 18, 30), title: "Rosa 13,99 · Sistema" },
      { id: 4, date: d(15), title: "Verde 12,49 · Ana Souza" },
      { id: 5, date: d(9), title: "Fora da vista" },
      { id: 6, date: d(28), title: "Azul 12,49 · Ana Souza" },
    ],
  },
];

describe("DateLanes", () => {
  it("a barra com data inválida, a que ainda se digita, não aparece nem derruba a tela", () => {
    const nada = new Date(NaN);
    render(<DateLanes lanes={[{ id: 1, label: "Promoção", bars: [{ id: 1, start: d(12), end: nada, title: "9,99" }, { id: 2, start: nada, end: null, title: "8,99" }, { id: 3, start: d(12), end: d(14), title: "7,99" }], marks: [{ id: 1, date: nada, title: "Ana Souza" }] }]} start={d(10)} days={22} />);
    expect(screen.queryByText("9,99")).toBeNull();
    expect(screen.queryByText("8,99")).toBeNull();
    expect(screen.getByText("7,99")).toBeTruthy();
  });

  it("raias como listas, barras cortadas nas bordas, pontos por dia e as setas", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { baseElement } = render(<DateLanes lanes={raias} start={d(10)} days={22} onStartChange={aoMudar} />);
    const grupo = screen.getByRole("group", { name: "10 a 31 de dezembro" });
    expect(grupo).toBeTruthy();

    const preco = screen.getByRole("list", { name: "Preço" });
    const barras = within(preco).getAllByRole("listitem");
    expect(barras.map((b) => b.textContent)).toEqual(["12,99, até 19/12/2026", "13,49 se aprovado, a partir de 20/12/2026"]);
    // 10 a 19 = 10 de 22 dias, cortada no começo
    expect(barras[0]?.style.left).toBe("0%");
    expect(Number.parseFloat(barras[0]?.style.width ?? "")).toBeCloseTo((10 / 22) * 100);
    expect(barras[0]?.hasAttribute("data-cut-start")).toBe(true);
    expect(barras[1]?.hasAttribute("data-cut-end")).toBe(true);
    expect(barras[1]?.getAttribute("data-variant")).toBe("dashed");

    const promocao = within(screen.getByRole("list", { name: "Promoção" })).getByRole("listitem");
    expect(promocao.textContent).toBe("10,99 · −15%, 14/12 a 24/12/2026");
    expect(promocao.hasAttribute("data-cut-start")).toBe(false);

    // os do mesmo dia ficam num ponto; o 11, o 14 e o 15 estão perto demais para o texto: o ponto é um botão com a dica
    const mudancas = within(screen.getByRole("list", { name: "Mudanças" })).getAllByRole("listitem");
    expect(mudancas).toHaveLength(4);
    expect(screen.getByRole("button", { name: "11/12/2026: 12,99 · Sistema" })).toBeTruthy();
    // o 28 tem folga: o texto fica à vista e, no último quarto, cresce para a esquerda
    expect(mudancas[3]?.textContent).toContain("28/12/2026: Azul 12,49 · Ana Souza");
    expect(mudancas[3]?.hasAttribute("data-end")).toBe(true);
    expect(screen.getByRole("button", { name: "14/12/2026: Promoção · Ana Souza; Rosa 13,99 · Sistema" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "15/12/2026: Verde 12,49 · Ana Souza" })).toBeTruthy();
    expect(screen.queryByText(/Fora da vista/)).toBeNull();
    expect(screen.getByText("Hoje")).toBeTruthy();
    await semViolacoes(baseElement);

    await user.click(screen.getByRole("button", { name: "Próximo período" }));
    expect(aoMudar).toHaveBeenLastCalledWith(d(1, 12));
    await user.click(screen.getByRole("button", { name: "Período anterior" }));
    expect(aoMudar).toHaveBeenLastCalledWith(d(18, 10));
  });

  it("sem setas, sem hoje e o título do período", () => {
    render(<DateLanes lanes={raias.slice(0, 1)} start={d(1)} today={null} title="Dezembro" aria-label="Preço de dezembro" />);
    expect(screen.getByRole("group", { name: "Preço de dezembro" })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText("Hoje")).toBeNull();
    // 1 a 21: a barra de 1 a 5 aparece inteira
    expect(within(screen.getByRole("list", { name: "Preço" })).getAllByRole("listitem")[0]?.textContent).toBe("12,99, até 19/12/2026");
    expect(screen.getByText("11,99")).toBeTruthy();
  });

  it("formatPeriod", () => {
    expect(formatPeriod(d(10), d(31))).toBe("10 a 31 de dezembro");
    expect(formatPeriod(d(20, 10), d(10))).toBe("20 de novembro a 10 de dezembro");
    expect(formatPeriod(d(28), new Date(2027, 0, 17))).toBe("28 de dezembro de 2026 a 17 de janeiro de 2027");
  });
});
