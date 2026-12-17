import { render, screen } from "@testing-library/react";
import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MultiSelect, Pill, PillsInput, TagsInput } from "../src";
import { semViolacoes } from "./setup";

describe("MultiSelect com descrição", () => {
  it("mostra a descrição embaixo e filtra por ela", async () => {
    const user = userEvent.setup();
    const perfis = [
      { value: "caixa", label: "Caixa", description: "Vende e recebe no PDV." },
      { value: "gerente", label: "Gerente", description: "Aprova descontos e sangrias da loja." },
    ];
    const { baseElement } = render(<MultiSelect label="Perfis" data={perfis} />);
    const campo = screen.getByRole("combobox");
    await user.click(campo);
    expect(screen.getByRole("option", { name: "Gerente Aprova descontos e sangrias da loja." })).toBeTruthy();
    await semViolacoes(baseElement);
    await user.type(campo, "sangria");
    expect(screen.getAllByRole("option").map((o) => o.getAttribute("data-value"))).toEqual(["gerente"]);
  });
});

describe("Pill e PillsInput", () => {
  it("Pill com botão de tirar", async () => {
    const user = userEvent.setup();
    const tirar = vi.fn();
    const { container } = render(<Pill withRemoveButton onRemove={tirar}>Calçados</Pill>);
    await user.click(screen.getByRole("button", { name: "Remover Calçados" }));
    expect(tirar).toHaveBeenCalled();
    await semViolacoes(container);
  });

  it("PillsInput: o rótulo é do campo", () => {
    render(<PillsInput label="Etiquetas"><Pill>A</Pill><PillsInput.Field /></PillsInput>);
    expect(screen.getByRole("textbox", { name: "Etiquetas" })).toBeTruthy();
  });

  it("className e style vão para o conjunto com o rótulo; classNames.root, para a caixa", () => {
    const { container } = render(<MultiSelect label="Lojas" data={["Orla"]} className="campo" style={{ maxWidth: 4 }} classNames={{ root: "caixa" }} />);
    const conjunto = container.querySelector<HTMLElement>(".campo");
    expect(conjunto?.querySelector("label")?.textContent).toBe("Lojas");
    expect(conjunto?.style.maxWidth).toBe("4px");
    expect(conjunto?.querySelector<HTMLElement>(".caixa")?.style.maxWidth).toBe("");
  });
});

describe("MultiSelect", () => {
  it("escolhe vários (etiquetas), alterna e tira com Backspace", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { baseElement } = render(<MultiSelect label="Lojas" data={["Jardins", "Orla", "Centro"]} onChange={aoMudar} />);
    const campo = screen.getByRole("combobox", { name: "Lojas" });
    await user.click(campo);
    await user.click(screen.getByRole("option", { name: "Jardins" }));
    await user.click(screen.getByRole("option", { name: "Centro" }));
    expect(aoMudar).toHaveBeenLastCalledWith(["Jardins", "Centro"]);
    expect(screen.getByRole("option", { name: "Centro" }).getAttribute("aria-selected")).toBe("true");
    await semViolacoes(baseElement);
    await user.keyboard("{Backspace}");
    expect(aoMudar).toHaveBeenLastCalledWith(["Jardins"]);
  });

  it("maxValues e hidePickedOptions", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<MultiSelect label="Lojas" data={["Jardins", "Orla"]} defaultValue={["Jardins"]} maxValues={1} hidePickedOptions onChange={aoMudar} />);
    await user.click(screen.getByRole("combobox"));
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Orla"]);
    await user.click(screen.getByRole("option", { name: "Orla" }));
    expect(aoMudar).not.toHaveBeenCalled();
  });
});

describe("TagsInput", () => {
  it("Enter e vírgula criam; repetida (sem acento) não entra; Backspace tira", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<TagsInput label="Categorias" onChange={aoMudar} />);
    const campo = screen.getByRole("combobox", { name: "Categorias" });
    await user.type(campo, "Calçados{Enter}");
    await user.type(campo, "acessórios,");
    expect(aoMudar).toHaveBeenLastCalledWith(["Calçados", "acessórios"]);
    await user.type(campo, "calcados{Enter}");
    expect(aoMudar).toHaveBeenCalledTimes(2);
    await user.keyboard("{Backspace}");
    expect(aoMudar).toHaveBeenLastCalledWith(["Calçados"]);
  });

  it("Enter na sugestão marcada cria só ela (não o texto digitado antes)", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<TagsInput label="Categorias" data={["Acessórios"]} onChange={aoMudar} inputProps={{ onKeyDown: aoMudar.bind(null, "tecla") }} />);
    await user.type(screen.getByRole("combobox", { name: "Categorias" }), "ac{ArrowDown}{Enter}");
    expect(aoMudar.mock.calls.filter((c) => c[0] !== "tecla")).toEqual([[["Acessórios"]]]);
    // o onKeyDown de inputProps também roda
    expect(aoMudar.mock.calls.some((c) => c[0] === "tecla")).toBe(true);
  });
});

describe("MultiSelect com busca no servidor", () => {
  it("avisa a busca, não filtra de novo e guarda o rótulo da escolhida que saiu da lista", async () => {
    const user = userEvent.setup();
    const buscou = vi.fn();
    const lojas = [{ value: "1", label: "Loja Centro" }];
    const achadas = [{ value: "2", label: "Loja Iguatemi" }];
    function Campo() {
      const [busca, setBusca] = useState("");
      const [valor, setValor] = useState(["1"]);
      return (
        <MultiSelect label="Lojas" data={busca ? achadas : lojas} value={valor} onChange={setValor} filter={false}
          onSearchChange={(b) => { buscou(b); setBusca(b); }} />
      );
    }
    render(<Campo />);
    await user.type(screen.getByRole("combobox"), "xyz");
    expect(buscou).toHaveBeenLastCalledWith("xyz");
    // "xyz" não casa com o rótulo, mas o servidor achou: aparece assim mesmo
    await user.click(screen.getByRole("option", { name: "Loja Iguatemi" }));
    expect(buscou).toHaveBeenLastCalledWith("");
    // as etiquetas: a que veio da busca e a que já estava, com o nome mesmo fora da lista de agora
    expect(screen.getByRole("button", { name: "Remover Loja Centro" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remover Loja Iguatemi" })).toBeTruthy();
  });
});
