import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionList, AppShell, AuthLayout, Badge, Button, Container, Drawer, Grid, Menu, OneTimeCodeInput, Paper, QrCode, Text } from "../src";
import { topoSemRolar } from "../src/alturaAteABase";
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

/** O jsdom não rola: a posição e a altura da página são ditas aqui. */
const rolarPara = (y: number, comODedo = true) =>
  act(() => {
    if (comODedo) window.dispatchEvent(new Event("touchmove"));
    Object.defineProperty(window, "scrollY", { configurable: true, value: y });
    window.dispatchEvent(new Event("scroll"));
  });

describe("AppShell.TabBar ao rolar", () => {
  afterEach(() => {
    Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
    Reflect.deleteProperty(document.documentElement, "scrollHeight");
  });

  it("sai ao rolar para baixo e só volta ao rolar para cima perto do começo", () => {
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 5000 });
    render(<AppShell.TabBar><AppShell.NavItem icon="group" label="Início" /></AppShell.TabBar>);
    const abas = screen.getByRole("navigation");
    const fora = () => abas.hasAttribute("data-away");
    expect(fora()).toBe(false);
    rolarPara(5); // o dedo parado treme
    expect(fora()).toBe(false);
    rolarPara(300);
    expect(fora()).toBe(true);
    rolarPara(2000);
    rolarPara(1500); // para cima, mas longe do começo (a janela do teste tem 768)
    expect(fora()).toBe(true);
    rolarPara(380);
    expect(fora()).toBe(false);
    rolarPara(420);
    expect(fora()).toBe(true);
    rolarPara(0);
    expect(fora()).toBe(false);
  });

  it("a página que o programa rola (ao abrir um item) não esconde as abas", () => {
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 5000 });
    render(<AppShell.TabBar><AppShell.NavItem icon="group" label="Início" /></AppShell.TabBar>);
    rolarPara(600, false);
    expect(screen.getByRole("navigation").hasAttribute("data-away")).toBe(false);
  });

  it("o elástico do Safari no fim da página não conta como rolar", () => {
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 1000 });
    render(<AppShell.TabBar><AppShell.NavItem icon="group" label="Início" /></AppShell.TabBar>);
    rolarPara(232);
    rolarPara(290);
    rolarPara(232);
    expect(screen.getByRole("navigation").hasAttribute("data-away")).toBe(true);
  });
});

describe("AppShell.Main no computador", () => {
  const css = readFileSync(join(import.meta.dirname, "../src/AppShell/AppShell.module.css"), "utf8");

  it("só o corpo rola, com o lugar da barra guardado nele, e a página nunca tem barra", () => {
    const computador = css.slice(css.indexOf("@media (min-width: 600px)"));
    expect(computador).toMatch(/\.root \{[^}]*height: 100dvh;[^}]*overflow: hidden;/);
    expect(computador).toMatch(/\.main \{[^}]*overflow-y: auto;[^}]*scrollbar-gutter: stable;/);
  });

  it("sem nada em foco, a tecla de rolar vai para o corpo; com um campo em foco, não", () => {
    render(<AppShell.Main><input aria-label="Nome" /></AppShell.Main>);
    const corpo = screen.getByRole("main");
    fireEvent.keyDown(document.body, { key: "PageDown" });
    expect(document.activeElement).toBe(document.body); // o conteúdo cabe: não há o que rolar
    Object.defineProperty(corpo, "scrollHeight", { configurable: true, value: 900 });
    fireEvent.keyDown(document.body, { key: "a" });
    expect(document.activeElement).toBe(document.body);
    fireEvent.keyDown(document.body, { key: "PageDown" });
    expect(document.activeElement).toBe(corpo);
    screen.getByLabelText("Nome").focus();
    fireEvent.keyDown(document.activeElement as Element, { key: "PageDown" });
    expect(document.activeElement).toBe(screen.getByLabelText("Nome"));
  });

  it("o começo de um item não muda com o corpo rolado", () => {
    render(<div data-testid="corpo"><div><span data-testid="item" /></div></div>);
    const item = screen.getByTestId("item");
    item.getBoundingClientRect = () => new DOMRect(0, 100 - screen.getByTestId("corpo").scrollTop, 10, 10);
    expect(topoSemRolar(item)).toBe(100);
    screen.getByTestId("corpo").scrollTop = 60;
    expect(topoSemRolar(item)).toBe(100);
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
