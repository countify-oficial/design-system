import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Trace, type TraceStep } from "../src";
import { semViolacoes } from "./setup";

const feitos: TraceStep[] = [
  { title: "Consultou as vendas de novembro", status: "done", detail: "12 lojas" },
  { title: "Comparou com as metas do mês", status: "done", detail: "3 abaixo da meta" },
  { title: "Montou a planilha", status: "done" },
];

describe("Trace", () => {
  it("lista com o estado de cada passo em texto; o resumo abre e fecha (aria-expanded)", async () => {
    const mudou = vi.fn();
    const { container } = render(<Trace steps={feitos} onOpenedChange={mudou} />);
    const botao = screen.getByRole("button", { name: "Feito em 3 passos" });
    expect(botao.getAttribute("aria-expanded")).toBe("true");
    const itens = screen.getAllByRole("listitem");
    expect(itens).toHaveLength(3);
    expect(itens[0]?.textContent).toBe("Consultou as vendas de novembro, feito12 lojas");
    expect(document.getElementById(botao.getAttribute("aria-controls") ?? "")?.tagName).toBe("UL");
    await semViolacoes(container);
    fireEvent.click(botao);
    expect(botao.getAttribute("aria-expanded")).toBe("false");
    expect(mudou).toHaveBeenCalledWith(false);
  });

  it("resumo: Pensando… com passo em andamento, Parou com um erro, ou o do app; estados em texto", () => {
    const { rerender } = render(<Trace steps={[{ title: "Consultou as vendas", status: "done" }, { title: "Comparando", status: "running" }]} />);
    expect(screen.getByRole("button", { name: "Pensando…" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")[1]?.textContent).toBe("Comparando, em andamento");
    rerender(<Trace steps={[{ title: "Montou a planilha", status: "error", detail: <button type="button">Tentar de novo</button> }]} />);
    expect(screen.getByRole("button", { name: "Parou com um erro" })).toBeTruthy();
    expect(screen.getByRole("listitem").textContent).toBe("Montou a planilha, erroTentar de novo");
    rerender(<Trace steps={feitos} summary="Três passos" defaultOpened={false} />);
    expect(screen.getByRole("button", { name: "Três passos" })).toBeTruthy();
  });

  it("sem passos não aparece (nada de \"Feito em 0 passos\")", () => {
    const { container } = render(<Trace steps={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it("controlado: quem abre é o app", () => {
    render(<Trace steps={feitos} opened={false} />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
  });
});
