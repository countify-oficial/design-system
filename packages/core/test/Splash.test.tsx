import { act, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Splash } from "../src";
import { semViolacoes } from "./setup";

const marca = (
  <svg viewBox="0 0 40 40" role="img" aria-label="Marca">
    <rect x="0" y="0" width="40" height="40" fill="blue" stroke="blue" pathLength={1} />
    <g data-spin="">
      <circle cx="20" cy="20" r="10" fill="none" stroke="white" pathLength={1} data-step="5" />
    </g>
  </svg>
);

describe("Splash", () => {
  it("anuncia 'Carregando' dentro do status e esconde a marca do leitor de tela", async () => {
    const { container } = render(<Splash>{marca}</Splash>);
    // o texto entra depois da região: o leitor de tela anuncia o que muda dentro dela
    expect(screen.getByRole("status").textContent).toBe("");
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Carregando"));
    expect(screen.queryByRole("img", { name: "Marca" })).toBeNull();
    await semViolacoes(container);
  });

  it("cada forma no seu passo: o data-step, senão a ordem; o último passo fica na marca", () => {
    const { container } = render(<Splash>{marca}</Splash>);
    const passos = [...container.querySelectorAll<SVGElement>("[pathLength]")].map((f) => f.style.getPropertyValue("--_i"));
    expect(passos).toEqual(["0", "5"]);
    expect((container.querySelector("[aria-hidden]") as HTMLElement).style.getPropertyValue("--_last")).toBe("5");
  });

  it("delay: a tela fica vazia e calada até o tempo; a mensagem é lida", () => {
    vi.useFakeTimers();
    render(
      <Splash delay={1000} label="Abrindo" message="Está demorando">
        {marca}
      </Splash>,
    );
    const el = screen.getByRole("status");
    expect(el.hasAttribute("data-waiting")).toBe(true);
    expect(el.textContent).toBe("Está demorando");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(el.hasAttribute("data-waiting")).toBe(false);
    expect(el.textContent).toBe("AbrindoEstá demorando");
    vi.useRealTimers();
  });
});
