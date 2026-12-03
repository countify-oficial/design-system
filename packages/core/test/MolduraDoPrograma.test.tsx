import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionList, AppShell, AuthLayout, Badge, Button, Container, Drawer, Grid, Menu, OneTimeCodeInput, Paper, QrCode, Text } from "../src";
import { semViolacoes } from "./setup";

describe("Container size", () => {
  it("dá a largura do token; align start encosta no começo; sem size, nada muda", () => {
    render(<><Container data-testid="a" size="lg" /><Container data-testid="b" size="sm" align="start" /><Container data-testid="c" /></>);
    const [a, b, c] = ["a", "b", "c"].map((id) => screen.getByTestId(id));
    expect([a?.style.getPropertyValue("--container-size"), a?.getAttribute("data-align")]).toEqual(["var(--cf-content-width-lg)", "center"]);
    expect(b?.getAttribute("data-align")).toBe("start");
    expect([c?.hasAttribute("data-size"), c?.hasAttribute("data-align")]).toEqual([false, false]);
  });
});

describe("ajustes pequenos", () => {
  it("Paper padding, Text breakWords e Grid align", () => {
    render(<><Paper data-testid="p" padding={4} /><Text data-testid="t" breakWords>a@b.c</Text><Grid data-testid="g" align="flex-end" /></>);
    expect(screen.getByTestId("p").style.getPropertyValue("--paper-padding")).toBe("var(--cf-space-4)");
    expect(screen.getByTestId("t").hasAttribute("data-break-words")).toBe(true);
    expect(screen.getByTestId("g").style.getPropertyValue("--grid-align")).toBe("flex-end");
  });

  it("o cabeçalho do Drawer não é um segundo banner", () => {
    render(<><header>Programa</header><Drawer opened onClose={() => undefined} title="Mais">x</Drawer></>);
    expect(screen.getAllByRole("banner")).toHaveLength(1);
  });
});

describe("AuthLayout", () => {
  it("cartão (main) com a marca e o formulário, rodapé (contentinfo); wide alarga", async () => {
    const { container, rerender } = render(<AuthLayout logo={<span>Marca</span>} footer={<span>v1.0</span>}><h1>Entrar</h1></AuthLayout>);
    expect(within(screen.getByRole("main")).getByText("Marca")).toBeTruthy();
    expect(within(screen.getByRole("contentinfo")).getByText("v1.0")).toBeTruthy();
    await semViolacoes(container);
    rerender(<AuthLayout wide><h1>Entrar</h1></AuthLayout>);
    expect(container.querySelector("[data-wide]")).toBeTruthy();
    expect(screen.queryByRole("contentinfo")).toBeNull();
  });
});

describe("AppShell.User e AppShell.More", () => {
  it("User: avatar, nome e empresa; é o alvo de um Menu", async () => {
    const { container } = render(
      <AppShell>
        <AppShell.Sidebar end={<Menu><Menu.Target><AppShell.User name="Ana Lima" description="Grupo Exemplo" aria-label="Conta de Ana Lima" /></Menu.Target><Menu.Dropdown><Menu.Item>Sair</Menu.Item></Menu.Dropdown></Menu>}>
          <span />
        </AppShell.Sidebar>
      </AppShell>,
    );
    const botao = screen.getByRole("button", { name: "Conta de Ana Lima" });
    expect(within(botao).getByText("Grupo Exemplo")).toBeTruthy();
    fireEvent.click(botao);
    expect(await screen.findByRole("menuitem", { name: "Sair" })).toBeTruthy();
    await semViolacoes(container);
  });

  it("More: abre a gaveta; um link de dentro fecha; controlado avisa", () => {
    const mudou = vi.fn();
    const { rerender } = render(<AppShell.TabBar><AppShell.More><a href="#lojas">Lojas</a><button>Sair</button></AppShell.More></AppShell.TabBar>);
    fireEvent.click(screen.getByRole("button", { name: "Mais" }));
    const gaveta = screen.getByRole("dialog", { name: "Mais" });
    fireEvent.click(within(gaveta).getByRole("button", { name: "Sair" }));
    expect(screen.getByRole("dialog", { name: "Mais" })).toBeTruthy();
    fireEvent.click(within(gaveta).getByRole("link", { name: "Lojas" }));
    expect(screen.getByRole("button", { name: "Mais" }).getAttribute("aria-expanded")).toBe("false");

    rerender(<AppShell.TabBar><AppShell.More opened onOpenedChange={mudou} label="Menu"><a href="#lojas">Lojas</a></AppShell.More></AppShell.TabBar>);
    fireEvent.click(within(screen.getByRole("dialog", { name: "Menu" })).getByRole("link", { name: "Lojas" }));
    expect(mudou).toHaveBeenCalledWith(false);
  });
});

describe("ActionList", () => {
  it("lista com título, detalhe e as ações à direita", async () => {
    const { container } = render(
      <ActionList>
        <ActionList.Item title="Loja sem contabilista" description="Escolha quem assina"><Badge color="warn">Vencido</Badge><Button size="sm">Abrir</Button></ActionList.Item>
        <ActionList.Item title="Convite vencido" />
      </ActionList>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(within(screen.getAllByRole("listitem")[0] as HTMLElement).getByRole("button", { name: "Abrir" })).toBeTruthy();
    await semViolacoes(container);
  });
});

describe("QrCode", () => {
  it("imagem com o texto alternativo e o lado; com fundo, força o modo claro", async () => {
    const { container, rerender } = render(<QrCode src="data:image/png;base64,AAAA" alt="QR do autenticador" size={160} />);
    const img = screen.getByRole("img", { name: "QR do autenticador" });
    expect([img.getAttribute("width"), container.firstElementChild?.getAttribute("data-cf-color-scheme")]).toEqual(["160", "light"]);
    await semViolacoes(container);
    // fora do modo escuro, sem fundo não muda nada
    rerender(<QrCode src="data:image/png;base64,AAAA" alt="QR" withBackground={false} />);
    expect(container.firstElementChild?.hasAttribute("data-dark")).toBe(false);
  });
});

describe("OneTimeCodeInput", () => {
  it("só algarismos, aceita colar com espaço e avisa no último", async () => {
    const completo = vi.fn();
    const { container } = render(<OneTimeCodeInput label="Código do aplicativo" onComplete={completo} />);
    const campo = screen.getByLabelText<HTMLInputElement>("Código do aplicativo");
    expect([campo.inputMode, campo.autocomplete]).toEqual(["numeric", "one-time-code"]);
    fireEvent.change(campo, { target: { value: "12a3" } });
    expect(campo.value).toBe("123");
    fireEvent.change(campo, { target: { value: "123 456" } });
    expect([campo.value, completo.mock.calls]).toEqual(["123456", [["123456"]]]);
    await semViolacoes(container);
  });
});
