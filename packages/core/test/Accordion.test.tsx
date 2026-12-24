import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Accordion, Checkbox } from "../src";
import { semViolacoes } from "./setup";

const Exemplo = (props: { multiple?: boolean; onChange?: (v: string[]) => void }) => (
  <Accordion {...props}>
    {["Contagem", "Câmeras", "Conta"].map((t) => (
      <Accordion.Item key={t} value={t}>
        <Accordion.Control>{t}</Accordion.Control>
        <Accordion.Panel>Sobre {t}</Accordion.Panel>
      </Accordion.Item>
    ))}
  </Accordion>
);

describe("Accordion", () => {
  it("abre um por vez; título é h3 com botão aria-expanded ligado ao painel", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(<Exemplo onChange={aoMudar} />);
    const contagem = screen.getByRole("button", { name: "Contagem" });
    expect(contagem.parentElement?.tagName).toBe("H3");
    await user.click(contagem);
    expect(contagem.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("region", { name: "Contagem" }).textContent).toBe("Sobre Contagem");
    await user.click(screen.getByRole("button", { name: "Câmeras" }));
    expect(contagem.getAttribute("aria-expanded")).toBe("false");
    expect(aoMudar).toHaveBeenLastCalledWith(["Câmeras"]);
    await semViolacoes(container);
  });

  it("multiple deixa vários abertos", async () => {
    const user = userEvent.setup();
    render(<Exemplo multiple />);
    await user.click(screen.getByRole("button", { name: "Contagem" }));
    await user.click(screen.getByRole("button", { name: "Conta" }));
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-expanded"))).toEqual(["true", "false", "true"]);
  });

  it("o que vai ao lado do título (aside) fica fora do botão: usar um não mexe no outro", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Accordion defaultValue={["vendas"]}>
        <Accordion.Item value="vendas">
          <Accordion.Control aside={<Checkbox label="Tudo" aria-label="Tudo em Vendas" />}>Vendas</Accordion.Control>
          <Accordion.Panel>As telas de venda</Accordion.Panel>
        </Accordion.Item>
      </Accordion>,
    );
    const titulo = screen.getByRole("button", { name: "Vendas" });
    const tudo = screen.getByRole<HTMLInputElement>("checkbox", { name: "Tudo em Vendas" });
    expect(titulo.contains(tudo)).toBe(false);
    await user.click(tudo);
    expect([tudo.checked, titulo.getAttribute("aria-expanded")]).toEqual([true, "true"]);
    await user.click(titulo);
    expect([tudo.checked, titulo.getAttribute("aria-expanded")]).toEqual([true, "false"]);
    await semViolacoes(container);
  });

  it("setas, Home e End andam entre os títulos", async () => {
    const user = userEvent.setup();
    render(<Exemplo />);
    screen.getByRole("button", { name: "Contagem" }).focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Câmeras");
    await user.keyboard("{End}");
    expect(document.activeElement?.textContent).toBe("Conta");
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Contagem");
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement?.textContent).toBe("Conta");
  });
});
