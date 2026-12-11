import { CountifyProvider } from "@countify-oficial/provider";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Alert, Button, EmptyState, Notification } from "../src";
import { semViolacoes } from "./setup";

describe("Alert, Notification e EmptyState", () => {
  it("Alert de erro: role alert, ícone na cor de queda, título e texto", async () => {
    const { container } = render(<Alert color="down" title="Não foi possível carregar">Tente de novo em instantes.</Alert>);
    const a = screen.getByRole("alert");
    expect(a.style.getPropertyValue("--tone-c")).toBe("var(--cf-color-down)");
    expect(a.querySelector("svg")).not.toBeNull();
    expect(a.textContent).toContain("Não foi possível carregar");
    await semViolacoes(container);
  });

  it("Alert informativo é status; icon={null} tira o ícone; fechar chama onClose", () => {
    const aoFechar = vi.fn();
    render(<Alert icon={null} withCloseButton onClose={aoFechar}>Sem conexão · atualizado às 14:32</Alert>);
    const a = screen.getByRole("status");
    expect(a.querySelectorAll("svg")).toHaveLength(1); // só o do botão de fechar
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(aoFechar).toHaveBeenCalled();
  });

  it("Notification: status, ação e erro como alert", async () => {
    const { container } = render(
      <>
        <Notification title="Análise salva" action={<Button variant="subtle" size="sm">Desfazer</Button>} />
        <Notification color="down" loading>Falha ao enviar</Notification>
      </>,
    );
    expect(screen.getByRole("status").textContent).toContain("Análise salva");
    expect(screen.getByRole("alert").dataset["color"]).toBe("down");
    await semViolacoes(container);
  });

  it("Notification: ação e fechar usam os tokens do outro modo (o fundo é invertido)", async () => {
    const aviso = (color?: "down") => (
      <Notification color={color} title="Análise salva" action={<Button variant="subtle" size="sm">Desfazer</Button>} withCloseButton />
    );
    const modo = () => ["Desfazer", "Fechar"].map((n) => screen.getByRole("button", { name: n }).closest("[data-cf-color-scheme]")?.getAttribute("data-cf-color-scheme"));
    const { container, rerender } = render(aviso());
    expect(modo()).toEqual(["dark", "dark"]);
    // no outro modo, o fechar usa o texto (o bg do outro modo sumiria no fundo invertido)
    expect(screen.getByRole("button", { name: "Fechar" }).style.getPropertyValue("--ai-color")).toBe("var(--cf-color-text)");
    await semViolacoes(container);
    rerender(<CountifyProvider colorScheme="dark">{aviso("down")}</CountifyProvider>);
    expect(modo()).toEqual(["light", "light"]);
  });

  it("EmptyState: título, descrição e ação", async () => {
    const { container } = render(<EmptyState title="Nenhuma análise salva" description="Salve uma análise para ver aqui."><Button variant="dashed">+ Nova análise</Button></EmptyState>);
    expect(screen.getByText("Nenhuma análise salva").tagName).toBe("P");
    expect(screen.getByRole("button", { name: "+ Nova análise" })).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
    await semViolacoes(container);
  });

  it("EmptyState variant=error: alert, ícone de alerta, título padrão e Tentar de novo antes das ações", async () => {
    const onRetry = vi.fn();
    const { container } = render(<EmptyState variant="error" description="As vendas de hoje ficaram de fora." onRetry={onRetry}><Button variant="subtle">Ver avisos</Button></EmptyState>);
    const a = screen.getByRole("alert");
    expect(a.querySelector("svg")).not.toBeNull();
    expect(screen.getByText("Esta parte não carregou").tagName).toBe("P");
    expect(Array.from(a.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["Tentar de novo", "Ver avisos"]);
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    await semViolacoes(container);
  });
});
