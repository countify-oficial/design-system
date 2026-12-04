import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, Bubble, Message } from "../src";
import { semViolacoes } from "./setup";

describe("Message", () => {
  it("article com quem falou e a hora; avatar, cabeçalho, conteúdo e rodapé", async () => {
    const { container } = render(
      <Message author="Assistente" time="14:32" avatar={<Avatar name="Assistente" size="sm" />} header="Assistente" footer="Visto">
        <Bubble>Três lojas ficaram abaixo.</Bubble>
      </Message>,
    );
    const msg = screen.getByRole("article", { name: "Assistente, 14:32" });
    expect(msg.getAttribute("data-side")).toBe("start");
    expect(msg.textContent).toBe("ASAssistenteTrês lojas ficaram abaixo.Visto");
    expect(screen.getByRole("img", { name: "Assistente" })).toBeTruthy();
    await semViolacoes(container);
  });

  it("grouped: sem cabeçalho e com o avatar invisível (guarda o lugar)", () => {
    render(
      <Message author="Assistente" grouped avatar={<Avatar name="Assistente" size="sm" />} header="Assistente">
        <Bubble>Continua.</Bubble>
      </Message>,
    );
    const msg = screen.getByRole("article", { name: "Assistente" });
    expect(msg.getAttribute("data-grouped")).toBe("true");
    expect(msg.textContent).not.toContain("Assistente");
    expect(screen.queryByRole("img")).toBeNull(); // aria-hidden em volta
  });
});
