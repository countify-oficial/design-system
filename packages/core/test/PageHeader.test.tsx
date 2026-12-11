import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, Checkbox, FilterChip, HelpTip, ImageInput, Menu, PageHeader, Section, Switch, TextInput } from "../src";
import { semViolacoes } from "./setup";

describe("PageHeader, Section, HelpTip e FilterChip", () => {
  it("PageHeader.More com primary: [ Salvar | ⋯ ] num grupo só", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PageHeader title="Camiseta">
        <PageHeader.More primary={<Button>Salvar</Button>}>
          <Menu.Item>Salvar e novo</Menu.Item>
        </PageHeader.More>
      </PageHeader>,
    );
    const grupo = screen.getByRole("group", { name: "Ações da página" });
    expect(grupo.contains(screen.getByRole("button", { name: "Salvar" }))).toBe(true);
    await semViolacoes(container);
    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    expect(await screen.findByRole("menuitem", { name: "Salvar e novo" })).toBeTruthy();
  });

  it("PageHeader.More: o ⋯ ao lado do principal abre os outros botões", async () => {
    const user = userEvent.setup();
    const duplicar = vi.fn();
    const { container } = render(
      <PageHeader title="Camiseta">
        <PageHeader.More>
          <Menu.Item onClick={duplicar}>Duplicar</Menu.Item>
        </PageHeader.More>
        <Button>Salvar</Button>
      </PageHeader>,
    );
    await semViolacoes(container);
    await user.click(screen.getByRole("button", { name: "Mais ações" }));
    await user.click(await screen.findByRole("menuitem", { name: "Duplicar" }));
    expect(duplicar).toHaveBeenCalledTimes(1);
  });

  it("PageHeader: título em h1 e as ações; sem voltar por padrão", async () => {
    const { container } = render(
      <PageHeader title="Layouts">
        <Button>Novo layout</Button>
      </PageHeader>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Layouts" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Novo layout" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Voltar" })).toBeNull();
    expect(container.querySelector("header")?.hasAttribute("data-with-back")).toBe(false);
    await semViolacoes(container);
  });

  it("PageHeader: leftSection antes do título, os dois no lead; sem ela, nenhum lead", async () => {
    const { container, rerender } = render(
      <PageHeader title="Camiseta básica" help="O cadastro do produto." leftSection={<ImageInput compact label="Foto do produto" value={null} onChange={() => undefined} />}>
        <Button>Salvar</Button>
      </PageHeader>,
    );
    const titulo = screen.getByRole("heading", { level: 1, name: "Camiseta básica" });
    const miniatura = screen.getByRole("button", { name: "Foto do produto" });
    const lead = container.querySelector("header > div");
    expect(lead?.contains(miniatura) && lead.contains(titulo)).toBe(true);
    expect(miniatura.compareDocumentPosition(titulo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ajuda: Camiseta básica" })).toBeTruthy();
    await semViolacoes(container);
    rerender(<PageHeader title="Camiseta básica" classNames={{ lead: "meu-lead" }} />);
    expect(container.querySelector("header > h1")).toBe(screen.getByRole("heading", { level: 1 }));
    expect(container.querySelector(".meu-lead")).toBeNull();
    rerender(<PageHeader title="Camiseta básica" leftSection={<span>F</span>} classNames={{ lead: "meu-lead" }} />);
    expect(container.querySelector("header > .meu-lead > h1")).toBeTruthy();
  });

  it("PageHeader: o voltar é botão com onBack e link com backHref, com o nome da tela de origem", async () => {
    const aoVoltar = vi.fn();
    const { container, rerender } = render(<PageHeader title="Usuário" onBack={aoVoltar} />);
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(aoVoltar).toHaveBeenCalledTimes(1);
    rerender(<PageHeader title="Usuário" backHref="/ajustes" backLabel="Ajustes" />);
    expect(screen.getByRole("link", { name: "Ajustes" }).getAttribute("href")).toBe("/ajustes");
    expect(container.querySelector("header")?.hasAttribute("data-with-back")).toBe(true);
    await semViolacoes(container);
  });

  it("o \"i\" ao lado do título, do rótulo do campo, da chave e da caixa: abre a explicação e não liga a chave", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(
      <>
        <PageHeader title="Grupos" help="Agrupam as empresas.">
          <Button>Novo</Button>
        </PageHeader>
        <TextInput label="Nome" help="Aparece nas listas." required />
        <Switch label="Ativo" help="Desligado, some das escolhas." onChange={aoMudar} />
        <Checkbox label="Empresa ativa" help="Desmarque se fechou." />
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Grupos" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Nome" })).toBeTruthy();
    expect(screen.queryByText("Agrupam as empresas.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Ajuda: Grupos" }));
    expect(await screen.findByText("Agrupam as empresas.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Ajuda: Ativo" }));
    expect(await screen.findByText("Desligado, some das escolhas.")).toBeTruthy();
    expect(aoMudar).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Ajuda: Nome" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ajuda: Empresa ativa" })).toBeTruthy();
    await semViolacoes(container);
  });

  it("Section: região com o nome do título, o i e o que vai à direita", async () => {
    const { container } = render(
      <Section title="Impressoras" help="As impressoras ligadas a este computador." aside={<Button variant="outline">Acrescentar</Button>}>
        <p>conteúdo</p>
      </Section>,
    );
    const secao = screen.getByRole("region", { name: "Impressoras" });
    expect(secao.querySelector("h2")?.textContent).toBe("Impressoras");
    expect(screen.getByRole("button", { name: "Ajuda: Impressoras" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Acrescentar" })).toBeTruthy();
    expect(secao.textContent).toContain("conteúdo");
    await semViolacoes(container);
  });

  it("Section: sem help não há ?; order muda o nível do título", () => {
    render(<Section title="Filial" order={3} />);
    expect(screen.getByRole("heading", { level: 3, name: "Filial" })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("HelpTip: o clique abre a explicação com o nome do botão e Esc fecha", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<HelpTip label="Ajuda: Conversão">Vendas divididas pelas entradas.</HelpTip>);
    const botao = screen.getByRole("button", { name: "Ajuda: Conversão" });
    await user.click(botao);
    expect(botao.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("dialog", { name: "Ajuda: Conversão" }).textContent).toBe("Vendas divididas pelas entradas.");
    await semViolacoes(baseElement);
    await user.keyboard("{Escape}");
    expect(botao.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(botao);
  });

  it("FilterChip: mostra a escolha, marca o filtro aplicado e é o alvo de um Menu", async () => {
    const user = userEvent.setup();
    const aoEscolher = vi.fn();
    const { baseElement } = render(
      <Menu>
        <Menu.Target>
          <FilterChip active>Marca · Lume</FilterChip>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item onClick={aoEscolher}>Todas as marcas</Menu.Item>
          <Menu.Item>Lume</Menu.Item>
        </Menu.Dropdown>
      </Menu>,
    );
    const chip = screen.getByRole("button", { name: "Marca · Lume" });
    expect(chip.hasAttribute("data-active")).toBe(true);
    await user.click(chip);
    expect(chip.getAttribute("aria-expanded")).toBe("true");
    await semViolacoes(baseElement);
    await user.click(screen.getByRole("menuitem", { name: "Todas as marcas" }));
    expect(aoEscolher).toHaveBeenCalledTimes(1);
  });

  it("FilterChip: neutro sem active; disabled não clica", () => {
    const aoClicar = vi.fn();
    render(
      <FilterChip disabled onClick={aoClicar}>
        Hoje
      </FilterChip>,
    );
    const chip = screen.getByRole("button", { name: "Hoje" });
    expect(chip.hasAttribute("data-active")).toBe(false);
    fireEvent.click(chip);
    expect(aoClicar).not.toHaveBeenCalled();
  });
});
