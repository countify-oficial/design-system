import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatComposer } from "../src";
import { semViolacoes } from "./setup";

const caixa = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Pergunte sobre vendas, estoque ou notas…" });

describe("ChatComposer", () => {
  it("não controlado: Enviar desativado vazio; Enter envia e limpa; Shift+Enter não envia", async () => {
    const enviar = vi.fn();
    const { container } = render(<ChatComposer onSubmit={enviar} onAttach={() => undefined} />);
    const botao = screen.getByRole<HTMLButtonElement>("button", { name: "Enviar" });
    expect(botao.disabled).toBe(true);
    fireEvent.change(caixa(), { target: { value: "   " } });
    expect(botao.disabled).toBe(true);
    fireEvent.change(caixa(), { target: { value: "Quais lojas?" } });
    expect(botao.disabled).toBe(false);
    fireEvent.keyDown(caixa(), { key: "Enter", shiftKey: true });
    expect(enviar).not.toHaveBeenCalled();
    fireEvent.keyDown(caixa(), { key: "Enter" });
    expect(enviar).toHaveBeenCalledWith("Quais lojas?");
    expect(caixa().value).toBe("");
    await semViolacoes(container);
  });

  it("Enter durante a composição de texto (IME) não envia; o botão envia", () => {
    const enviar = vi.fn();
    render(<ChatComposer onSubmit={enviar} defaultValue="かな" />);
    fireEvent.keyDown(caixa(), { key: "Enter", isComposing: true });
    fireEvent.keyDown(caixa(), { key: "Enter", keyCode: 229 });
    expect(enviar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(enviar).toHaveBeenCalledWith("かな");
  });

  it("controlado: quem limpa é o app; contador com maxLength", () => {
    function Tela({ aoEnviar }: { aoEnviar: (v: string) => void }) {
      const [texto, setTexto] = useState("Oi");
      return <ChatComposer value={texto} onChange={setTexto} onSubmit={aoEnviar} maxLength={500} withCounter />;
    }
    const enviar = vi.fn();
    const { container } = render(<Tela aoEnviar={enviar} />);
    expect(container.textContent).toContain("2/500");
    fireEvent.keyDown(caixa(), { key: "Enter" });
    expect(enviar).toHaveBeenCalledWith("Oi");
    expect(caixa().value).toBe("Oi");
  });

  describe("altura sem field-sizing (Safari antigo)", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });
    // o jsdom não faz layout: a altura do texto vem do scrollHeight simulado
    const altura = (px: number) => vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockReturnValue(px);

    it("sem suporte, a altura acompanha o texto (o max-height do CSS limita)", () => {
      vi.stubGlobal("CSS", { supports: () => false });
      altura(24);
      render(<ChatComposer onSubmit={() => undefined} />);
      expect(caixa().style.height).toBe("24px");
      altura(72);
      fireEvent.change(caixa(), { target: { value: "uma\nduas\ntrês" } });
      expect(caixa().style.height).toBe("72px");
    });

    it("com suporte, quem cresce é o CSS: nada de altura no style", () => {
      vi.stubGlobal("CSS", { supports: (p: string, v: string) => p === "field-sizing" && v === "content" });
      altura(72);
      render(<ChatComposer onSubmit={() => undefined} defaultValue={"uma\nduas"} />);
      expect(caixa().style.height).toBe("");
    });
  });

  it("loading: não envia; com onStop, o botão vira Parar; anexar e anexos", () => {
    const parar = vi.fn();
    const anexar = vi.fn();
    const enviar = vi.fn();
    const { rerender } = render(<ChatComposer onSubmit={enviar} defaultValue="Oi" loading onAttach={anexar} attachments={<span>vendas-nov.xlsx</span>} />);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Enviar" }).disabled).toBe(true);
    fireEvent.keyDown(caixa(), { key: "Enter" });
    expect(enviar).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Anexar" }));
    expect(anexar).toHaveBeenCalledTimes(1);
    expect(screen.getByText("vendas-nov.xlsx")).toBeTruthy();
    rerender(<ChatComposer onSubmit={enviar} defaultValue="Oi" loading onStop={parar} attach={<button type="button">Meu anexo</button>} />);
    fireEvent.click(screen.getByRole("button", { name: "Parar" }));
    expect(parar).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Meu anexo" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Anexar" })).toBeNull();
  });
});
