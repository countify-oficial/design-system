import { act, render, screen } from "@testing-library/react";
import { startTransition, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Transition, type TransitionProps } from "../src";

const Caixa = (props: Omit<TransitionProps, "children">) => (
  <Transition {...props}>{(style) => <div data-testid="caixa" style={style} />}</Transition>
);
const caixa = () => screen.queryByTestId("caixa");

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Transition", () => {
  it("entra: estado de fora, depois o de dentro, e avisa ao terminar", () => {
    const aoEntrar = vi.fn();
    const { rerender } = render(<Caixa mounted={false} transition="scale" onEntered={aoEntrar} />);
    expect(caixa()).toBeNull();
    rerender(<Caixa mounted transition="scale" onEntered={aoEntrar} />);
    expect(caixa()?.style.opacity).toBe("0");
    expect(caixa()?.style.transform).toBe("scale(var(--cf-transition-scale))");
    act(() => {
      vi.advanceTimersToNextFrame();
    });
    expect(caixa()?.style.opacity).toBe("1");
    expect(caixa()?.style.transitionDuration).toBe("150ms");
    expect(aoEntrar).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(aoEntrar).toHaveBeenCalledOnce();
  });

  it("sai: anima e só então desmonta, e avisa", () => {
    const aoSair = vi.fn();
    const { rerender } = render(<Caixa mounted duration="slow" transition="slide-up" onExited={aoSair} />);
    expect(caixa()?.style.opacity).toBe("1");
    rerender(<Caixa mounted={false} duration="slow" transition="slide-up" onExited={aoSair} />);
    expect(caixa()?.style.transform).toBe("translateY(var(--cf-transition-slide))");
    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(caixa()).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(caixa()).toBeNull();
    expect(aoSair).toHaveBeenCalledOnce();
  });

  it("keepMounted deixa no DOM com display: none", () => {
    render(<Caixa mounted={false} keepMounted />);
    expect(caixa()?.style.display).toBe("none");
  });

  it("com reduzir movimento, a duração é 0", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((q) => ({ matches: q.includes("reduced-motion"), media: q, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
    const { rerender } = render(<Caixa mounted={false} />);
    rerender(<Caixa mounted />);
    act(() => {
      vi.advanceTimersToNextFrame();
    });
    expect(caixa()?.style.transitionDuration).toBe("0ms");
  });
});

// a tela manda fechar no instante em que o relógio da entrada toca (a resposta do servidor é de baixa prioridade)
describe("Transition que fecha enquanto termina de abrir", () => {
  let mudar: (aberta: boolean) => void;
  let aoDesenhar: (() => void) | undefined;
  /** Desenhado depois da caixa, no mesmo passo. */
  function Vizinho() {
    const chamar = aoDesenhar;
    aoDesenhar = undefined;
    chamar?.();
    return null;
  }
  function Tela() {
    const [aberta, setAberta] = useState(false);
    useEffect(() => {
      mudar = setAberta;
    }, []);
    return <><Caixa mounted={aberta} /><Vizinho /></>;
  }
  function abrir() {
    render(<Tela />);
    act(() => mudar(true));
    act(() => {
      vi.advanceTimersToNextFrame();
    });
    expect(caixa()?.style.opacity).toBe("1");
  }
  function sumiu() {
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(caixa()).toBeNull();
  }

  it("o relógio toca com o fechamento já desenhado e ainda não aplicado", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined); // o React avisa do relógio chamado durante o desenho
    abrir();
    act(() => {
      aoDesenhar = () => void vi.advanceTimersByTime(150);
      startTransition(() => mudar(false));
    });
    sumiu();
  });

  it("o relógio já tocou, e o fechamento passa na frente dele", () => {
    abrir();
    act(() => {
      startTransition(() => void vi.advanceTimersByTime(150));
      flushSync(() => mudar(false));
    });
    sumiu();
  });
});
