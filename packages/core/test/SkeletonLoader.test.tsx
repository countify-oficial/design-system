import { CountifyProvider } from "@countify-oficial/provider";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SkeletonLoader } from "../src";
import { semViolacoes } from "./setup";

const blocos = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('[aria-hidden="true"]'));

afterEach(() => vi.useRealTimers());

describe("SkeletonLoader", () => {
  it("delay: espera 1 s invisível e calado (guarda o lugar, com o status) e só então aparece e anuncia; delay={0} na hora", () => {
    vi.useFakeTimers();
    render(<><SkeletonLoader variant="list" data-testid="a" /><SkeletonLoader delay={0} data-testid="b" /></>);
    const s = screen.getByTestId("a");
    expect(s.getAttribute("role")).toBe("status");
    // aria-busy na região viva faria o leitor de tela calar o aviso
    expect(s.hasAttribute("aria-busy")).toBe(false);
    expect(s.hasAttribute("data-waiting")).toBe(true);
    expect(s.textContent).toBe("");
    expect(blocos(s)).toHaveLength(9);
    expect(screen.getByTestId("b").hasAttribute("data-waiting")).toBe(false);
    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(s.hasAttribute("data-waiting")).toBe(true);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(s.hasAttribute("data-waiting")).toBe(false);
    expect(s.textContent).toBe("Carregando");
  });

  it("delay={0}: o texto entra um instante depois da região, para o leitor de tela anunciar", () => {
    vi.useFakeTimers();
    render(<SkeletonLoader delay={0} />);
    const s = screen.getByRole("status", { name: "Carregando" });
    expect(s.textContent).toBe("");
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(s.textContent).toBe("Carregando");
  });

  it("text: 3 linhas, a última mais curta; anuncia 'Carregando'", async () => {
    const { container } = render(<SkeletonLoader />);
    const s = screen.getByRole("status", { name: "Carregando" });
    expect(blocos(s).map((b) => b.style.getPropertyValue("--sk-width"))).toEqual(["100%", "100%", "60%"]);
    await semViolacoes(container);
  });

  it("stat: os três blocos do cartão de número do mockup (96, 140, 112)", () => {
    render(<SkeletonLoader variant="stat" count={2} cols={2} />);
    const s = screen.getByRole("status");
    expect(s.style.getPropertyValue("--sg-cols")).toBe("2");
    expect(blocos(s).slice(0, 3).map((b) => [b.style.getPropertyValue("--sk-width"), b.style.getPropertyValue("--sk-height")]))
      .toEqual([["calc(96 * var(--cf-px, 1px))", "calc(16 * var(--cf-px, 1px))"], ["calc(140 * var(--cf-px, 1px))", "calc(32 * var(--cf-px, 1px))"], ["calc(112 * var(--cf-px, 1px))", "calc(16 * var(--cf-px, 1px))"]]);
    expect(blocos(s)).toHaveLength(6);
  });

  it("list: linhas com avatar redondo e duas linhas de texto", () => {
    render(<SkeletonLoader variant="list" count={2} />);
    const s = screen.getByRole("status");
    expect(s.querySelectorAll("[data-circle]")).toHaveLength(2);
    expect(blocos(s)).toHaveLength(6);
  });

  it("card, animate={false} e texto do provider", () => {
    render(<CountifyProvider messages={{ loading: "Loading" }}><SkeletonLoader variant="card" animate={false} /></CountifyProvider>);
    const s = screen.getByRole("status", { name: "Loading" });
    expect(s.querySelector("[data-animate]")).toBeNull();
    expect(blocos(s)).toHaveLength(4);
  });

  it("table: cabeçalho e uma linha por count, com as colunas pedidas", async () => {
    const { container } = render(<SkeletonLoader variant="table" count={2} columns={3} />);
    const s = screen.getByRole("status");
    expect(s.style.getPropertyValue("--sl-columns")).toBe("3");
    expect(s.querySelectorAll("[data-head]")).toHaveLength(1);
    expect(blocos(s)).toHaveLength(9);
    expect(blocos(s).slice(0, 3).map((b) => b.style.getPropertyValue("--sk-height"))).toEqual(Array(3).fill("var(--cf-space-3)"));
    await semViolacoes(container);
  });

  it("form: rótulo e caixa na altura do campo, em colunas", () => {
    render(<SkeletonLoader variant="form" count={4} cols={2} />);
    const s = screen.getByRole("status");
    expect(s.style.getPropertyValue("--sg-cols")).toBe("2");
    expect(blocos(s).filter((_, i) => i % 2).map((b) => b.style.getPropertyValue("--sk-height"))).toEqual(Array(4).fill("var(--cf-input-height-md)"));
  });
});
