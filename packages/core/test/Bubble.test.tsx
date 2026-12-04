import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Bubble, Message } from "../src";
import { semViolacoes } from "./setup";

describe("Bubble", () => {
  it("conteúdo rico e hora; o lado vem da Message em volta, ou start", async () => {
    const { container } = render(
      <>
        <Bubble time="14:32">Três lojas: <b>Centro</b></Bubble>
        <Message author="Você" side="end"><Bubble time="14:31">Quais lojas?</Bubble></Message>
      </>,
    );
    const [assistente, pessoa] = [...container.querySelectorAll("[data-side]")].filter((el) => el.tagName === "DIV");
    expect(assistente?.getAttribute("data-side")).toBe("start");
    expect(assistente?.textContent).toBe("Três lojas: Centro14:32");
    expect(pessoa?.getAttribute("data-side")).toBe("end");
    expect(render(<Bubble side="end">Oi</Bubble>).container.firstElementChild?.getAttribute("data-side")).toBe("end");
    await semViolacoes(container);
  });

  it("na Message agrupada, a bolha sai sem a ponta (data-grouped), nos dois lados", () => {
    const { container } = render(
      <>
        <Message author="Você" side="end"><Bubble>Primeira</Bubble></Message>
        <Message author="Você" side="end" grouped><Bubble>Segunda</Bubble></Message>
        <Message author="Assistente" grouped><Bubble>Continua</Bubble></Message>
      </>,
    );
    const bolhas = [...container.querySelectorAll("article > div > div > div")];
    expect(bolhas.map((b) => [b.getAttribute("data-side"), b.getAttribute("data-grouped")])).toEqual([["end", null], ["end", "true"], ["start", "true"]]);
  });

  it("error: \"Não enviada\" e \"Tentar de novo\" chama onRetry; sem onRetry, só o aviso", async () => {
    const tentar = vi.fn();
    const { container, rerender } = render(<Bubble side="end" error onRetry={tentar}>Oi</Bubble>);
    expect(container.textContent).toContain("Não enviada");
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(tentar).toHaveBeenCalledTimes(1);
    await semViolacoes(container);
    rerender(<Bubble side="end" error>Oi</Bubble>);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
