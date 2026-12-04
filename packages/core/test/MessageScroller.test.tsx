import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Bubble, Message, MessageScroller } from "../src";
import { semViolacoes } from "./setup";

// o jsdom não mede: cada mensagem tem 100 de altura e a área mostra 300
function medidas(el: HTMLElement) {
  Object.defineProperty(el, "clientHeight", { configurable: true, get: () => 300 });
  Object.defineProperty(el, "scrollHeight", { configurable: true, get: () => el.querySelectorAll("article").length * 100 });
}

const conversa = (ids: number[]) =>
  ids.map((i) => (
    <Message key={i} author="Assistente">
      <Bubble>{`Mensagem ${i}`}</Bubble>
    </Message>
  ));

function montar(ids: number[]) {
  // mede antes do primeiro desenho: o componente rola no useLayoutEffect
  const { rerender, container } = render(<MessageScroller aria-label="Conversa">{conversa(ids)}</MessageScroller>);
  const log = screen.getByRole("log", { name: "Conversa" });
  medidas(log);
  rerender(<MessageScroller aria-label="Conversa">{conversa(ids)}</MessageScroller>);
  const desenhar = (novos: number[]) => rerender(<MessageScroller aria-label="Conversa">{conversa(novos)}</MessageScroller>);
  return { log, desenhar, container };
}

describe("MessageScroller", () => {
  it("log polite que abre na mais nova e acompanha as novas quando está no fim", async () => {
    const { log, desenhar, container } = montar([1, 2, 3, 4, 5]);
    expect(log.getAttribute("aria-live")).toBe("polite");
    expect(log.scrollTop).toBe(500);
    desenhar([1, 2, 3, 4, 5, 6]);
    expect(log.scrollTop).toBe(600);
    expect(screen.queryByRole("button")).toBeNull();
    await semViolacoes(container);
  });

  it("rolou para cima: não puxa, mostra o botão, que leva ao fim e põe o foco na conversa", () => {
    const { log, desenhar } = montar([1, 2, 3, 4, 5]);
    log.scrollTop = 100;
    fireEvent.scroll(log);
    desenhar([1, 2, 3, 4, 5, 6]);
    expect(log.scrollTop).toBe(100);
    const ir = vi.fn(({ top }: ScrollToOptions) => {
      log.scrollTop = top ?? 0;
    });
    log.scrollTo = ir as unknown as typeof log.scrollTo;
    fireEvent.click(screen.getByRole("button", { name: "Ir para a mensagem mais nova" }));
    expect(ir).toHaveBeenCalledWith({ top: 600, behavior: "smooth" });
    expect(document.activeElement).toBe(log);
    act(() => void fireEvent.scroll(log));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("mensagens antigas no topo mantêm a posição de leitura", () => {
    const { log, desenhar } = montar([3, 4, 5, 6, 7]);
    log.scrollTop = 0;
    fireEvent.scroll(log);
    desenhar([1, 2, 3, 4, 5, 6, 7]);
    expect(log.scrollTop).toBe(200); // as duas novas (2 × 100) ficam acima do que estava na tela
  });

  it("busy: aria-busy enquanto a resposta chega", () => {
    render(<MessageScroller busy>{conversa([1])}</MessageScroller>);
    expect(screen.getByRole("log").getAttribute("aria-busy")).toBe("true");
  });
});
