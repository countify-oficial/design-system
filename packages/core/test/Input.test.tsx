import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { Icon, Input, TagsInput, Textarea, TextInput } from "../src";
import { semViolacoes } from "./setup";

describe("Input e TextInput", () => {
  it("TextInput: rótulo ligado ao campo, descrição e erro no aria-describedby", async () => {
    const { container } = render(<TextInput label="E-mail" description="O de acesso" error="E-mail inválido" required defaultValue="ana@" />);
    const campo = screen.getByRole("textbox", { name: /E-mail/ });
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(campo.hasAttribute("required")).toBe(true);
    const descritos = (campo.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent);
    expect(descritos).toEqual(["O de acesso", "E-mail inválido"]);
    expect(screen.getByRole("alert").textContent).toBe("E-mail inválido");
    expect(campo.parentElement?.hasAttribute("data-error")).toBe(true);
    await semViolacoes(container);
  });

  it("filled por padrão; outline, tamanho e seções", () => {
    render(<TextInput label="Buscar" variant="outline" size="lg" leftSection={<Icon name="search" />} placeholder="Nome, cidade ou código" />);
    const caixa = screen.getByRole("textbox").parentElement as HTMLElement;
    expect(caixa.dataset["variant"]).toBe("outline");
    expect(caixa.style.getPropertyValue("--input-height")).toBe("var(--cf-input-height-lg)");
    expect(caixa.querySelector('[data-position="left"] svg')).not.toBeNull();
  });

  it("cell: o campo da tabela (como a célula de uma planilha) no TextInput e no TagsInput", () => {
    render(
      <table>
        <tbody>
          <tr>
            <td>
              <TextInput aria-label="Referência" variant="cell" />
            </td>
            <td>
              <TagsInput aria-label="Códigos" variant="cell" value={[]} onChange={() => undefined} />
            </td>
          </tr>
        </tbody>
      </table>,
    );
    expect((screen.getByRole("textbox", { name: "Referência" }).parentElement as HTMLElement).dataset["variant"]).toBe("cell");
    expect(document.querySelectorAll('[data-variant="cell"]')).toHaveLength(2);
  });

  // no toque o contorno neutro fica sempre à vista: não pode ser mais forte que o vermelho do erro nem que o anel do foco
  it.each([
    ["Input", <TextInput key="i" aria-label="Campo" variant="cell" />, <TextInput key="i" aria-label="Campo" variant="cell" error="Até 2" />, <TextInput key="i" aria-label="Campo" variant="cell" disabled />],
    ["PillsInput", <TagsInput key="p" inputProps={{ "aria-label": "Campo" }} variant="cell" />, <TagsInput key="p" inputProps={{ "aria-label": "Campo" }} variant="cell" error="Até 2" />, <TagsInput key="p" inputProps={{ "aria-label": "Campo" }} variant="cell" disabled />],
  ])("cell no toque: %s com erro, com foco ou desabilitado não leva o contorno neutro", (pasta, parado, comErro, desabilitado) => {
    const css = readFileSync(join(import.meta.dirname, `../src/${pasta}/${pasta}.module.css`), "utf8");
    const seletor = /@media \(hover: none\) \{\s+(\.root\[data-variant="cell"\][^{]*) \{\s+box-shadow/.exec(css)?.[1]?.replace(".root", "");
    const neutro = () => document.querySelector('[data-variant="cell"]')?.matches(seletor as string);
    const { rerender } = render(parado);
    expect(neutro()).toBe(true);
    act(() => screen.getByLabelText("Campo").focus());
    expect(neutro()).toBe(false);
    act(() => screen.getByLabelText("Campo").blur());
    rerender(comErro);
    expect(neutro()).toBe(false);
    rerender(desabilitado);
    expect(neutro()).toBe(false);
  });

  it("cell com erro: o balão se prende à janela ao passar o mouse, e a primeira medida só acontece aí", async () => {
    render(<TextInput aria-label="Preço" variant="cell" defaultValue="0" error="Tem de ser maior que zero" />);
    const balao = screen.getByRole("alert");
    expect(balao.style.getPropertyValue("--error-x")).toBe("");
    fireEvent.pointerEnter(balao.parentElement as HTMLElement);
    await waitFor(() => expect(balao.style.getPropertyValue("--error-x")).toBe("8px")); // no jsdom o campo está em 0,0: volta 8 px para dentro
    expect(balao.style.getPropertyValue("--error-y")).toBe("-4px"); // 4 px acima do campo
  });

  it("cell com erro que chega com o campo em foco: já nasce no lugar", async () => {
    const { rerender } = render(<TextInput aria-label="Preço" variant="cell" defaultValue="0" />);
    screen.getByRole("textbox").focus();
    rerender(<TextInput aria-label="Preço" variant="cell" defaultValue="0" error="Tem de ser maior que zero" />);
    await waitFor(() => expect(screen.getByRole("alert").style.getPropertyValue("--error-x")).toBe("8px"));
  });

  it("digita e chama onChange; disabled desliga", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { rerender } = render(<TextInput label="Nome" onChange={aoMudar} />);
    await user.type(screen.getByRole("textbox"), "Lume");
    expect(aoMudar).toHaveBeenCalledTimes(4);
    rerender(<TextInput label="Nome" disabled />);
    expect(screen.getByRole("textbox").hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("textbox").parentElement?.hasAttribute("data-disabled")).toBe(true);
  });

  it("Input sozinho e Textarea com linhas", () => {
    render(<><Input aria-label="Solto" /><Textarea label="Observação" autosize minRows={2} /></>);
    expect(screen.getByRole("textbox", { name: "Solto" }).tagName).toBe("INPUT");
    const area = screen.getByRole("textbox", { name: "Observação" });
    expect([area.tagName, area.getAttribute("rows"), area.hasAttribute("data-autosize")]).toEqual(["TEXTAREA", "2", true]);
  });
});
