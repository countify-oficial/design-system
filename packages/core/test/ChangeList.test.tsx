import { CountifyProvider } from "@countify-oficial/provider";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChangeList } from "../src";
import { semViolacoes } from "./setup";

const campos = [
  { field: "Preço de venda", before: "R$ 39,90", after: "R$ 44,90" },
  { field: "NCM", before: "6912.00.00", after: "6911.10.10" },
  { field: "Situação", before: "Ativo", after: "Inativo" },
];

describe("ChangeList", () => {
  it("lista na ordem recebida, resumo com plural, data pt-BR e tabela com antes riscado e depois inserido", async () => {
    const { container } = render(
      <ChangeList>
        <ChangeList.Entry author="Ana Lima" date={new Date(2026, 11, 3, 14, 20)} subject="Caneca de porcelana" changes={campos} />
        <ChangeList.Entry author="Caio Dias" date="2026-12-01T10:00:00" changes={[{ field: "Marca", before: "Lume", after: null }]} />
      </ChangeList>,
    );
    const itens = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(itens).toHaveLength(2);
    expect(itens[0]?.textContent).toContain("Ana Lima alterou 3 campos");
    expect(itens[0]?.textContent).toContain("03/12/2026, 14:20 · Caneca de porcelana");
    expect(itens[1]?.textContent).toContain("Caio Dias alterou 1 campo");

    const tabela = within(itens[0] as HTMLElement).getByRole("table");
    expect(within(tabela).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Campo", "Antes", "Depois"]);
    expect(within(tabela).getByRole("rowheader", { name: "NCM" })).toBeTruthy();
    expect(tabela.querySelector("del")?.textContent).toContain("R$ 39,90");
    expect(tabela.querySelector("ins")?.textContent).toContain("R$ 44,90");
    // valor vazio é o "—" do provider, sem riscar nem inserir
    expect(itens[1]?.querySelector("ins")).toBeNull();
    expect(within(itens[1] as HTMLElement).getAllByRole("cell")[1]?.textContent).toContain("—");
    // sem opened/defaultOpened, não há botão
    expect(screen.queryByRole("button")).toBeNull();
    await semViolacoes(container);
  });

  it("recolhida começa fechada; o botão abre, troca o texto e avisa o app", async () => {
    const aoMudar = vi.fn();
    const { container } = render(
      <ChangeList>
        <ChangeList.Entry author="Bruno Reis" title="Bruno Reis criou o cadastro" date={new Date(2026, 10, 28, 9, 5)} defaultOpened={false} onOpenedChange={aoMudar} changes={[{ field: "Nome", after: "Caneca de porcelana" }]} />
      </ChangeList>,
    );
    expect(screen.getByRole("listitem").textContent).toContain("Bruno Reis criou o cadastro");
    const botao = screen.getByRole("button", { name: "Ver campos" });
    expect(botao.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById(botao.getAttribute("aria-describedby") ?? "")?.textContent).toBe("Bruno Reis criou o cadastro");
    expect(document.getElementById(botao.getAttribute("aria-controls") ?? "")?.contains(screen.getByRole("table", { hidden: true }))).toBe(true);
    expect(screen.queryByRole("table")).toBeNull();
    await semViolacoes(container);
    fireEvent.click(botao);
    expect(aoMudar).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("button", { name: "Ocultar campos" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("table")).toBeTruthy();
  });

  it("cadastro novo (nenhum antes): sem a coluna Antes, Campo | Valor; com um antes só, as três", async () => {
    const { container } = render(
      <ChangeList>
        <ChangeList.Entry author="Bruno Reis" date={0} changes={[{ field: "Nome", after: "Caneca" }, { field: "Situação", before: "", after: "Ativo" }]} />
        <ChangeList.Entry author="Caio Dias" date={0} changes={[{ field: "Nome", after: "Caneca" }, { field: "Situação", before: "Ativo", after: "Inativo" }]} />
      </ChangeList>,
    );
    const [novo, alterado] = screen.getAllByRole("table");
    expect(within(novo as HTMLElement).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Campo", "Valor"]);
    expect(within(novo as HTMLElement).getAllByRole("cell").map((c) => c.textContent)).toEqual(["Caneca", "Ativo"]);
    expect(novo?.querySelector("del")).toBeNull();
    expect(within(alterado as HTMLElement).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Campo", "Antes", "Depois"]);
    await semViolacoes(container);
  });

  it("os textos vêm do provider", () => {
    render(
      <CountifyProvider messages={{ changedFields: (a, n) => `${a} changed ${n} fields`, changeField: "Field", changeValue: "Value" }}>
        <ChangeList>
          <ChangeList.Entry author="Ana" date={0} changes={campos} />
          <ChangeList.Entry author="Bia" date={0} changes={[{ field: "Nome", after: "Caneca" }]} />
        </ChangeList>
      </CountifyProvider>,
    );
    expect(screen.getByText("Ana changed 3 fields")).toBeTruthy();
    expect(screen.getAllByRole("columnheader", { name: "Field" })).toHaveLength(2);
    expect(screen.getByRole("columnheader", { name: "Value" })).toBeTruthy();
  });
});
