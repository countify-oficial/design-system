import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { matchesMediaQuery, useClipboard, useIdle, useControllableState, useDebounce, useDelay, useDisclosure, useFileDrop, useId, useMediaQuery, scaleMediaQuery, ScreenScale } from "../src/index";

afterEach(() => vi.useRealTimers());

describe("useControllableState", () => {
  it("não controlado: guarda o valor e avisa a mudança", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));
    act(() => result.current[1]((v) => v + 1));
    expect(result.current[0]).toBe(2);
    expect(result.current[2]).toBe(false);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("controlado: mostra o value e só avisa; duas mudanças no mesmo evento somam", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ value: 5, defaultValue: 0, onChange }));
    act(() => {
      result.current[1]((v) => v + 1);
      result.current[1]((v) => v + 1);
    });
    expect(result.current[0]).toBe(5);
    expect(onChange.mock.calls).toEqual([[6], [7]]);
  });

  it("valor igual não chama onChange", () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: "a", onChange }));
    act(() => result.current[1]("a"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("controlado: o pai recusa e o mesmo pedido de novo ainda avisa (aba guardada por um confirm)", async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ value: "a", defaultValue: "a", onChange }));
    // dois cliques: o act assíncrono deixa as microtarefas correrem entre eles
    for (let i = 0; i < 2; i++) {
      await act(async () => {
        result.current[1]("b");
        await Promise.resolve();
      });
    }
    expect(onChange.mock.calls).toEqual([["b"], ["b"]]);
  });
});

describe("useDisclosure", () => {
  it("abre, fecha e alterna; avisa só quando muda", () => {
    const onOpen = vi.fn(), onClose = vi.fn();
    const { result } = renderHook(() => useDisclosure(false, { onOpen, onClose }));
    act(() => result.current[1].open());
    act(() => result.current[1].open());
    expect(result.current[0]).toBe(true);
    expect(onOpen).toHaveBeenCalledTimes(1);
    act(() => result.current[1].toggle());
    expect(result.current[0]).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("useDelay", () => {
  it("false até o tempo passar; com 0, true na hora", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useDelay(1000));
    expect(result.current).toBe(false);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(true);
    expect(renderHook(() => useDelay(0)).result.current).toBe(true);
  });

  it("de 0 para um tempo, recomeça a contar", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ ms }) => useDelay(ms), { initialProps: { ms: 500 } });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    rerender({ ms: 0 });
    expect(result.current).toBe(true);
    rerender({ ms: 500 });
    expect(result.current).toBe(false);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current).toBe(true);
  });
});

describe("useDebounce", () => {
  it("só muda depois do tempo sem mudança", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: "a" } });
    rerender({ v: "ab" });
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe("a");
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe("ab");
  });
});

describe("useId", () => {
  it("usa o id passado; sem ele, gera um estável", () => {
    expect(renderHook(() => useId("campo")).result.current).toBe("campo");
    const { result, rerender } = renderHook(() => useId());
    const primeiro = result.current;
    rerender();
    expect(result.current).toBe(primeiro);
    expect(primeiro).not.toBe("");
  });
});

describe("scaleMediaQuery", () => {
  const tela = (query: string, escala = 0.5) => scaleMediaQuery(query, escala).split(", print and ")[0];

  it("os cortes seguem a escala nas duas escritas, a do código e a do build", () => {
    expect(tela("(min-width: 768px)")).toBe("screen and (min-width: 384px)");
    expect(tela("(width >= 768px)")).toBe("screen and (width >= 384px)");
    expect(tela("(width>=768px)")).toBe("screen and (width>= 384px)");
    expect(tela("(height > 480px)")).toBe("screen and (height > 240px)");
    expect(tela("(width < 768px)")).toBe("screen and (width < 384px)");
  });

  it("entre o até 767 e o desde 768 não sobra vão", () => {
    expect(tela("(max-width: 767px)")).toBe("screen and (max-width: 383.99px)");
    expect(tela("(width<=767px)")).toBe("screen and (width<= 383.99px)");
  });

  it("no papel, os cortes de sempre; cada parte da vírgula por si; o que não é tamanho fica", () => {
    expect(scaleMediaQuery("(max-width: 1599px) and (pointer: fine), (max-height: 859px) and (pointer: fine), print", 0.5)).toBe(
      "screen and (max-width: 799.99px) and (pointer: fine), print and (max-width: 1599px) and (pointer: fine), " +
        "screen and (max-height: 429.99px) and (pointer: fine), print and (max-height: 859px) and (pointer: fine), print",
    );
    expect(scaleMediaQuery("(prefers-color-scheme: dark)", 0.5)).toBe("(prefers-color-scheme: dark)");
    expect(scaleMediaQuery("(min-width: 768px)", 1)).toBe("(min-width: 768px)");
  });

  it("o useMediaQuery pergunta com a escala em vigor", () => {
    const pedidas: string[] = [];
    vi.stubGlobal("matchMedia", (q: string) => {
      pedidas.push(q);
      return { matches: false, addEventListener: () => undefined, removeEventListener: () => undefined };
    });
    renderHook(() => useMediaQuery("(min-width: 768px)"), { wrapper: ({ children }) => <ScreenScale value={0.5}>{children}</ScreenScale> });
    vi.unstubAllGlobals();
    expect(new Set(pedidas)).toEqual(new Set(["screen and (min-width: 384px), print and (min-width: 768px)"]));
  });
});

describe("useMediaQuery (web)", () => {
  it("segue o matchMedia e muda junto", () => {
    let matches = false;
    const ouvintes = new Set<() => void>();
    vi.stubGlobal("matchMedia", (q: string) => ({
      media: q,
      get matches() { return matches; },
      addEventListener: (_: string, f: () => void) => ouvintes.add(f),
      removeEventListener: (_: string, f: () => void) => ouvintes.delete(f),
    }));
    const { result } = renderHook(() => useMediaQuery("(min-width: 768px)"));
    expect(result.current).toBe(false);
    matches = true;
    act(() => ouvintes.forEach((f) => f()));
    expect(result.current).toBe(true);
    vi.unstubAllGlobals();
  });

  it("muitos componentes com a mesma query dividem um ouvinte", () => {
    const ouvintes = new Set<() => void>();
    vi.stubGlobal("matchMedia", (q: string) => ({ media: q, matches: false, addEventListener: (_: string, f: () => void) => ouvintes.add(f), removeEventListener: () => undefined }));
    renderHook(() => [useMediaQuery("(prefers-reduced-motion: reduce)"), useMediaQuery("(prefers-reduced-motion: reduce)")]);
    expect(ouvintes.size).toBe(1);
    vi.unstubAllGlobals();
  });
});

describe("matchesMediaQuery (React Native)", () => {
  const cel = { width: 390, colorScheme: "dark" as const };
  it("largura e modo", () => {
    expect(matchesMediaQuery("(max-width: 767px)", cel)).toBe(true);
    expect(matchesMediaQuery("(min-width: 768px)", cel)).toBe(false);
    expect(matchesMediaQuery("(min-width: 320px) and (prefers-color-scheme: dark)", cel)).toBe(true);
  });
  it("o que não existe no celular dá erro claro", () => {
    expect(() => matchesMediaQuery("(hover: hover)", cel)).toThrow(/não suportada/);
    expect(() => matchesMediaQuery("(min-width: 40em)", cel)).toThrow(/px/);
  });
});

describe("useClipboard (web)", () => {
  it("copia, marca copiado e volta depois do tempo", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const { result } = renderHook(() => useClipboard({ timeout: 1000 }));
    await act(() => result.current.copy("K7Q-29XM"));
    expect(writeText).toHaveBeenCalledWith("K7Q-29XM");
    expect(result.current.copied).toBe(true);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.copied).toBe(false);
    vi.unstubAllGlobals();
  });

  it("sem área de transferência, guarda o erro", async () => {
    vi.stubGlobal("navigator", {});
    const { result } = renderHook(() => useClipboard());
    await act(() => result.current.copy("x"));
    expect(result.current.copied).toBe(false);
    expect(result.current.error?.message).toMatch(/indisponível/);
    vi.unstubAllGlobals();
  });
});

describe("useFileDrop", () => {
  afterEach(cleanup);
  function Area({ onDrop, disabled }: { onDrop: (f: File[]) => void; disabled?: boolean }) {
    const { over, dropProps } = useFileDrop({ check: (d) => (d.types.includes("Files") ? "arquivo" : null), onDrop, disabled });
    return (
      <div data-testid="area" data-over={over ?? "fora"} {...dropProps}>
        <span data-testid="filho">texto</span>
      </div>
    );
  }
  const arquivo = new File(["x"], "a.png", { type: "image/png" });
  const dados = () => ({ dataTransfer: { types: ["Files"], files: [arquivo], dropEffect: "copy" } });

  it("passar por cima de um filho não apaga o destaque; soltar entrega os arquivos e impede o navegador de abrir", () => {
    const aoSoltar = vi.fn();
    const { getByTestId } = render(<Area onDrop={aoSoltar} />);
    const area = getByTestId("area");
    fireEvent.dragEnter(area, dados());
    fireEvent.dragEnter(getByTestId("filho"), dados());
    fireEvent.dragLeave(area);
    expect(area.dataset["over"]).toBe("arquivo");
    fireEvent.dragLeave(getByTestId("filho"));
    expect(area.dataset["over"]).toBe("fora");
    fireEvent.dragEnter(area, dados());
    expect(fireEvent.drop(area, dados())).toBe(false);
    expect(aoSoltar).toHaveBeenCalledWith([arquivo]);
    expect(area.dataset["over"]).toBe("fora");
    // sem arquivo (um texto arrastado), nada muda
    fireEvent.dragEnter(area, { dataTransfer: { types: ["text/plain"], files: [] } });
    expect(area.dataset["over"]).toBe("fora");
  });

  it("desligada: não destaca nem recebe, mas o navegador também não abre o arquivo", () => {
    const aoSoltar = vi.fn();
    const { getByTestId } = render(<Area onDrop={aoSoltar} disabled />);
    const area = getByTestId("area");
    fireEvent.dragEnter(area, dados());
    expect(area.dataset["over"]).toBe("fora");
    expect(fireEvent.drop(area, dados())).toBe(false);
    expect(aoSoltar).not.toHaveBeenCalled();
  });
});

describe("useIdle", () => {
  it("fica ocioso sem atividade no prazo e volta com a próxima", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useIdle(1000));
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(result.current).toBe(false);
    act(() => {
      fireEvent.keyDown(window);
    });
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(result.current).toBe(false);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBe(true);
    act(() => {
      fireEvent.pointerDown(window);
    });
    expect(result.current).toBe(false);
    // parado de novo: o prazo volta a contar depois da primeira ociosidade
    act(() => {
      vi.advanceTimersByTime(2100);
    });
    expect(result.current).toBe(true);
  });

  it("com shareKey, a atividade de outra janela conta", () => {
    vi.useFakeTimers();
    localStorage.removeItem("t.atividade");
    const { result } = renderHook(() => useIdle(1000, { shareKey: "t.atividade" }));
    act(() => {
      vi.advanceTimersByTime(800);
    });
    // outra janela mexeu agora
    localStorage.setItem("t.atividade", String(Date.now()));
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(result.current).toBe(false);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(result.current).toBe(true);
  });

  it("horário no futuro na chave compartilhada não segura a ociosidade", () => {
    vi.useFakeTimers();
    localStorage.setItem("t.futuro", String(Date.now() + 1e9));
    const { result } = renderHook(() => useIdle(1000, { shareKey: "t.futuro" }));
    localStorage.setItem("t.futuro", String(Date.now() + 1e9));
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(result.current).toBe(true);
  });

  it("0 desliga", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useIdle(0));
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(result.current).toBe(false);
  });
});
