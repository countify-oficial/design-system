import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ComponentProps } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ActionIcon, Autocomplete, Button, Checkbox, DataTable, FilterBar, FilterSelect, Icon, MultiSelect, Radio, Select, Switch } from "../src";
import { semViolacoes } from "./setup";

describe("carregando", () => {
  it.each([
    ["Button", (p: { loading: boolean }) => <Button type="submit" {...p}>Salvar</Button>],
    ["ActionIcon", (p: { loading: boolean }) => <ActionIcon type="submit" aria-label="Salvar" {...p}><Icon name="check" /></ActionIcon>],
  ])("%s: mantém o foco e não envia o formulário outra vez", async (_, Botao) => {
    const enviar = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    const user = userEvent.setup();
    const { rerender } = render(<form onSubmit={enviar}><Botao loading={false} /></form>);
    const botao = screen.getByRole("button", { name: "Salvar" });
    await user.click(botao);
    expect(enviar).toHaveBeenCalledTimes(1);
    rerender(<form onSubmit={enviar}><Botao loading /></form>);
    expect(document.activeElement).toBe(botao);
    await user.keyboard("{Enter}");
    await user.click(botao);
    expect(enviar).toHaveBeenCalledTimes(1);
  });

  it("disabled continua desligando de verdade, também carregando", () => {
    render(<Button loading disabled>Salvar</Button>);
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
  });
});

/** O que os três campos recebem quando a busca falha. */
interface Resposta {
  loadError: true;
  onRetry: () => void;
  onChange: () => void;
}

describe("a busca das opções no servidor", () => {
  it("Select: a opção ativa diz se veio do teclado", async () => {
    const user = userEvent.setup();
    render(<Select label="Cidade" data={["Fortaleza", "Sobral"]} />);
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}");
    expect(document.querySelector('[data-active="keyboard"]')).not.toBeNull();
    fireEvent.pointerMove(screen.getByRole("option", { name: "Sobral" }));
    expect(document.querySelector('[data-active="keyboard"]')).toBeNull();
  });

  it("Select: buscando não diz 'Nada encontrado'; sem resultado, o leitor de tela é avisado", async () => {
    const user = userEvent.setup();
    const campo = (loading: boolean) => <Select label="Cidade" data={[]} searchable filter={false} loading={loading} />;
    const { rerender, baseElement } = render(campo(true));
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: "Buscando…" }).getAttribute("aria-disabled")).toBe("true");
    await semViolacoes(baseElement);
    rerender(campo(false));
    expect(screen.queryByRole("option", { name: "Buscando…" })).toBeNull();
    const aviso = await vi.waitFor(() => {
      const a = [...document.querySelectorAll('[aria-live="polite"]')].find((x) => x.textContent === "Nada encontrado");
      expect(a).toBeDefined();
      return a;
    });
    // a mensagem não é um valor
    await user.click(screen.getByRole("option", { name: "Nada encontrado" }));
    expect(aviso).toBeDefined();
    expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("");
  });

  it.each([
    ["Select", (p: Resposta) => <Select label="Cidade" data={["Sobral"]} searchable {...p} />],
    ["MultiSelect", (p: Resposta) => <MultiSelect label="Cidade" data={["Sobral"]} searchable {...p} />],
    ["Autocomplete", (p: Resposta) => <Autocomplete label="Cidade" data={["Sobral"]} {...p} />],
  ])("%s: a falha toma o lugar das opções e 'Tentar de novo' funciona pelo teclado, sem virar valor", async (_, Campo) => {
    const user = userEvent.setup();
    const deNovo = vi.fn();
    const aoMudar = vi.fn();
    const { baseElement } = render(<Campo loadError onRetry={deNovo} onChange={aoMudar} />);
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: "Não foi possível buscar" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "Sobral" })).toBeNull();
    await semViolacoes(baseElement);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(deNovo).toHaveBeenCalledTimes(1);
    expect(aoMudar).not.toHaveBeenCalled();
    expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("");
  });
});

describe("só leitura", () => {
  it("Checkbox, Switch e Radio: recebem o foco e não mudam, nem pelo teclado", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(
      <>
        <Checkbox label="Ativa" readOnly defaultChecked onChange={aoMudar} />
        <Switch label="Avisar" readOnly onChange={aoMudar} />
        <Radio.Group label="Tipo" readOnly defaultValue="a" onChange={aoMudar}>
          <Radio value="a" label="Loja" />
          <Radio value="b" label="Depósito" />
        </Radio.Group>
      </>,
    );
    const caixa = screen.getByRole<HTMLInputElement>("checkbox", { name: "Ativa" });
    const chave = screen.getByRole<HTMLInputElement>("switch", { name: "Avisar" });
    await user.tab();
    expect(document.activeElement).toBe(caixa);
    await user.keyboard(" ");
    await user.click(chave);
    await user.click(screen.getByRole("radio", { name: "Depósito" }));
    await user.keyboard("{ArrowDown}");
    expect(caixa.checked).toBe(true);
    expect(chave.checked).toBe(false);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Loja" }).checked).toBe(true);
    expect(aoMudar).not.toHaveBeenCalled();
    expect(caixa.getAttribute("aria-readonly")).toBe("true");
    await semViolacoes(container);
  });

  it("MultiSelect: mostra as escolhidas, sem tirar nem abrir", async () => {
    const user = userEvent.setup();
    const { container } = render(<MultiSelect label="Lojas" data={[{ value: "1", label: "Orla" }]} defaultValue={["1"]} readOnly />);
    expect(screen.getByText("Orla")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    await user.click(screen.getByLabelText("Lojas"));
    await user.keyboard("{Backspace}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByText("Orla")).toBeTruthy();
    await semViolacoes(container);
  });
});

describe("DataTable", () => {
  const linhas = [1, 2, 3].map((n) => ({ id: String(n), nome: `Loja ${n}` }));
  it("'Desmarcar' tira também as marcas de outra página e devolve o foco à tabela; a faixa nova é anunciada", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<DataTable columns={[{ key: "nome", title: "Loja" }]} rows={linhas} getRowId={(l) => l.id} selectable pageSize={2} defaultSelectedIds={["1", "3"]} onSelectedIdsChange={aoMudar} actions={<Button>Mover</Button>} />);
    expect(screen.getByText(/1–2 de 3/).getAttribute("aria-live")).toBe("polite");
    await user.click(within(screen.getByRole("toolbar")).getByRole("button", { name: "Desmarcar" }));
    expect(aoMudar).toHaveBeenLastCalledWith([]);
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Selecionar Loja 1" })));
  });
});

describe("FilterSelect", () => {
  function Filtro(p: Partial<ComponentProps<typeof FilterSelect>>) {
    const [v, setV] = useState<string | null>(null);
    return <FilterSelect label="Situação" data={[{ value: "a", label: "Ativa" }, { value: "p", label: "Pausada" }]} value={v} onChange={setV} {...p} />;
  }

  it("poucas opções: menu; o chip mostra a escolhida e 'Todos' tira o filtro", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<Filtro />);
    await user.click(screen.getByRole("button", { name: "Situação" }));
    expect(screen.getByRole("menuitemradio", { name: "Todos" }).getAttribute("aria-checked")).toBe("true");
    await semViolacoes(baseElement);
    await user.click(screen.getByRole("menuitemradio", { name: "Ativa" }));
    await user.click(await screen.findByRole("button", { name: "Situação · Ativa" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Todos" }));
    expect(await screen.findByRole("button", { name: "Situação" })).toBeTruthy();
  });

  it("muitas opções: abre com busca, e escolher fecha", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<Filtro data={Array.from({ length: 13 }, (_, i) => `Loja ${i + 1}`)} />);
    await user.click(screen.getByRole("button", { name: "Situação" }));
    await user.click(await screen.findByRole("combobox"));
    await semViolacoes(baseElement);
    await user.keyboard("13");
    await user.click(screen.getByRole("option", { name: "Loja 13" }));
    expect(await screen.findByRole("button", { name: "Situação · Loja 13" })).toBeTruthy();
    await vi.waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
  });

  it("busca no servidor: a escolhida fora da lista mostra o valueLabel", () => {
    render(<Filtro value="9" data={[]} valueLabel="Orla" onSearchChange={() => undefined} filter={false} />);
    expect(screen.getByRole("button", { name: "Situação · Orla" })).toBeTruthy();
  });

  describe("na tela estreita", () => {
    beforeEach(() => {
      const estreita = vi.spyOn(window, "matchMedia").mockImplementation((media) => ({ matches: true, media, onchange: null, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }) as unknown as MediaQueryList);
      return () => estreita.mockRestore();
    });
    it("a folha da FilterBar mostra o mesmo filtro como campo com rótulo", async () => {
      const user = userEvent.setup();
      render(<FilterBar search={<input aria-label="Buscar" />}><Filtro /></FilterBar>);
      await user.click(screen.getByRole("button", { name: /Filtros/ }));
      await user.click(await screen.findByRole("combobox", { name: "Situação" }));
      await user.click(screen.getByRole("option", { name: "Pausada" }));
      expect(screen.getByRole<HTMLInputElement>("combobox", { name: "Situação" }).value).toBe("Pausada");
    });
  });
});
