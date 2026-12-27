import { render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Autocomplete, Button, ComboboxPopover, filterCombobox, Mentions, parseComboboxData, Select, TextInput } from "../src";
import { configureAxe } from "jest-axe";
import { semViolacoes } from "./setup";

const cidades = ["Fortaleza", "São Paulo", "Sobral", { value: "crato", label: "Crato", disabled: true }];

describe("dados do Combobox", () => {
  it("grupos e busca sem acento", () => {
    const g = parseComboboxData(["A", { group: "Ceará", items: ["Fortaleza", "Sobral"] }]);
    expect(g.map((x) => x.group)).toEqual([null, "Ceará"]);
    expect(filterCombobox(parseComboboxData(cidades), "sao").flatMap((x) => x.items.map((i) => i.label))).toEqual(["São Paulo"]);
    expect(filterCombobox(parseComboboxData(cidades), "", 2).flatMap((x) => x.items)).toHaveLength(2);
  });
});

describe("Select", () => {
  it("descrição embaixo da opção: o nome é o texto visível (rótulo e descrição, uma vez só) e a busca procura nela", async () => {
    const user = userEvent.setup();
    const cfops = [
      { value: "5102", label: "5.102 · Venda de mercadoria", description: "Dentro do estado; mercadoria comprada de terceiros." },
      { value: "5405", label: "5.405 · Venda com ST já retida", description: "O ICMS já foi pago antes, por substituição tributária." },
      "5.910 · Bonificação",
    ];
    const { baseElement } = render(<Select label="CFOP" data={cfops} searchable />);
    const campo = screen.getByRole("combobox", { name: "CFOP" });
    await user.click(campo);
    const opcao = screen.getByRole("option", { name: "5.102 · Venda de mercadoria Dentro do estado; mercadoria comprada de terceiros." });
    // sem aria-labelledby/aria-describedby: nem nome diferente do visível, nem a descrição lida duas vezes
    expect(opcao.getAttribute("aria-labelledby")).toBeNull();
    expect(opcao.getAttribute("aria-describedby")).toBeNull();
    expect(opcao.hasAttribute("data-description")).toBe(true);
    expect(screen.getByRole("option", { name: "5.910 · Bonificação" }).hasAttribute("data-description")).toBe(false);
    // a altura padrão vem do CSS (10 linhas com descrição, 6 sem): o componente não fixa a de 6
    expect(screen.getByRole("listbox").style.getPropertyValue("--combobox-max-height")).toBe("var(--_default-height)");
    await semViolacoes(baseElement);
    // regra experimental (fora do semViolacoes); no jsdom o axe não vê o que aparece: com o aria-labelledby antigo ela
    // ficava "incomplete", agora nem se aplica
    const regra = "label-content-name-mismatch";
    const r = (await configureAxe({ rules: { region: { enabled: false }, [regra]: { enabled: true } } })(baseElement)) as { violations: { id: string }[]; incomplete?: { id: string }[] };
    expect([...r.violations, ...(r.incomplete ?? [])].filter((v) => v.id === regra)).toEqual([]);
    await user.type(campo, "substituicao");
    expect(screen.getAllByRole("option").map((o) => o.getAttribute("data-value"))).toEqual(["5405"]);
  });

  it("abre, anda com setas, escolhe com Enter; o campo mostra o rótulo", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { baseElement } = render(<Select label="Cidade" data={cidades} onChange={aoMudar} />);
    const campo = screen.getByRole("combobox", { name: "Cidade" });
    await user.click(campo);
    expect(screen.getByRole("listbox")).toBeTruthy();
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Fortaleza", "São Paulo", "Sobral", "Crato"]);
    await semViolacoes(baseElement);
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(aoMudar).toHaveBeenLastCalledWith("São Paulo", { value: "São Paulo", label: "São Paulo" });
    expect((campo as HTMLInputElement).value).toBe("São Paulo");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  });

  it("searchable filtra; vazio mostra a mensagem; clearable limpa", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<Select label="Cidade" data={cidades} searchable clearable defaultValue="Sobral" onChange={aoMudar} />);
    const campo = screen.getByRole("combobox", { name: "Cidade" });
    await user.clear(campo);
    await user.type(campo, "xyz");
    expect(screen.getByText("Nada encontrado")).toBeTruthy();
    await user.tab();
    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(aoMudar).toHaveBeenLastCalledWith(null, null);
  });

  it("searchable: ao clicar, o texto do escolhido fica selecionado e a busca o substitui", async () => {
    const user = userEvent.setup();
    render(<Select label="Cidade" data={cidades} searchable defaultValue="Sobral" />);
    const campo = screen.getByRole<HTMLInputElement>("combobox", { name: "Cidade" });
    await user.click(campo);
    expect([campo.selectionStart, campo.selectionEnd]).toEqual([0, "Sobral".length]);
    await user.keyboard("Forta");
    expect(campo.value).toBe("Forta");
    expect(screen.getByRole("option", { name: "Fortaleza" })).toBeTruthy();
  });

  it("searchable: mesmo se a seleção do clique se perder (Safari), a primeira tecla troca o nome pela busca", async () => {
    const user = userEvent.setup();
    render(<Select label="Cidade" data={cidades} searchable defaultValue="Sobral" />);
    const campo = screen.getByRole<HTMLInputElement>("combobox", { name: "Cidade" });
    await user.click(campo);
    campo.setSelectionRange(6, 6);
    await user.keyboard("Fo");
    expect(campo.value).toBe("Fo");
  });

  it("escolher a escolhida tira a escolha (allowDeselect)", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<Select label="Cidade" data={cidades} defaultValue="Fortaleza" onChange={aoMudar} />);
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: "Fortaleza" }).getAttribute("aria-selected")).toBe("true");
    await user.click(screen.getByRole("option", { name: "Fortaleza" }));
    expect(aoMudar).toHaveBeenLastCalledWith(null, null);
  });
});

describe("Autocomplete e ComboboxPopover", () => {
  it("Autocomplete: texto livre com sugestões", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<Autocomplete label="Loja" data={["Lume Jardins", "Lume Orla"]} onChange={aoMudar} />);
    const campo = screen.getByRole("combobox", { name: "Loja" });
    await user.type(campo, "orl");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Lume Orla"]);
    await user.click(screen.getByRole("option"));
    expect(aoMudar).toHaveBeenLastCalledWith("Lume Orla");
  });

  it("Tab fecha a lista; o onFocus e o onClick de quem usa continuam valendo", async () => {
    const user = userEvent.setup();
    const aoFocar = vi.fn();
    const aoClicar = vi.fn();
    render(
      <>
        <Autocomplete label="Loja" data={["Lume Jardins", "Lume Orla"]} onFocus={aoFocar} />
        <Select label="Cidade" data={cidades} onClick={aoClicar} />
        <TextInput label="Depois" />
      </>,
    );
    await user.click(screen.getByRole("combobox", { name: "Loja" }));
    expect(aoFocar).toHaveBeenCalledOnce();
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.tab();
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await user.click(screen.getByRole("combobox", { name: "Cidade" }));
    expect(aoClicar).toHaveBeenCalledOnce();
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.tab();
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  });

  it("Mentions: Esc dispensa a lista da menção; outra menção abre de novo", async () => {
    const user = userEvent.setup();
    render(<Mentions label="Comentário" data={["Ana", "Bruno"]} />);
    const campo = screen.getByRole("textbox", { name: "Comentário" });
    await user.type(campo, "oi @a");
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await user.type(campo, "n");
    expect(screen.queryByRole("listbox")).toBeNull();
    await user.type(campo, " @b");
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  it("ComboboxPopover: botão abre busca e opções; escolher fecha", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<ComboboxPopover data={cidades} onChange={aoMudar}><Button variant="outline">Cidade</Button></ComboboxPopover>);
    await user.click(screen.getByRole("button", { name: "Cidade" }));
    const busca = await screen.findByRole("combobox", { name: "Buscar" });
    // a lista solta tem o mesmo limite das que flutuam (a altura padrão do CSS) e rola por dentro
    const lista = screen.getByRole("listbox");
    expect([lista.style.maxHeight, lista.style.getPropertyValue("--combobox-max-height")]).toEqual([
      "var(--combobox-max-height)",
      "var(--_default-height)",
    ]);
    await user.type(busca, "sob");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(aoMudar).toHaveBeenLastCalledWith("Sobral", { value: "Sobral", label: "Sobral" });
    await waitFor(() => expect(screen.queryByRole("combobox", { name: "Buscar" })).toBeNull());
  });
});

describe("Select só leitura", () => {
  it.each([false, true])("lê o valor, recebe o foco e não abre nem limpa (searchable: %s)", async (searchable) => {
    const user = userEvent.setup();
    const mudou = vi.fn();
    const { container } = render(<Select label="Cidade" data={cidades} defaultValue="crato" onChange={mudou} clearable searchable={searchable} readOnly />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Cidade" });
    expect(campo.value).toBe("Crato");
    expect(campo.readOnly).toBe(true);
    await user.tab();
    expect(document.activeElement).toBe(campo);
    await user.click(campo);
    await user.keyboard("{ArrowDown}{Enter}a{Backspace}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(campo.value).toBe("Crato");
    expect(mudou).not.toHaveBeenCalled();
    expect(container.querySelector("[data-readonly]")).not.toBeNull();
    await semViolacoes(container);
  });
});

describe("Select com busca no servidor", () => {
  it("avisa a busca, não filtra de novo e mantém o nome da escolhida fora da lista", async () => {
    const user = userEvent.setup();
    const mudou = vi.fn();
    function Campo() {
      const [busca, setBusca] = useState("");
      const [valor, setValor] = useState<string | null>("1");
      const data = busca ? [{ value: "2", label: "Rede Norte" }] : [{ value: "1", label: "Rede Sul" }];
      return (
        <Select label="Grupo" searchable filter={false} data={data} value={valor} onSearchChange={setBusca}
          onChange={(v, item) => { mudou(item?.label); setValor(v); }} />
      );
    }
    render(<Campo />);
    const campo = screen.getByRole("combobox", { name: "Grupo" });
    expect((campo as HTMLInputElement).value).toBe("Rede Sul");
    await user.click(campo);
    await user.keyboard("zz");
    await user.click(screen.getByRole("option", { name: "Rede Norte" }));
    expect(mudou).toHaveBeenCalledWith("Rede Norte");
    expect((campo as HTMLInputElement).value).toBe("Rede Norte");
  });
});
