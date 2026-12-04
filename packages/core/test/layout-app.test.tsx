import { createEvent, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { ActionIcon, AppShell, Badge, Button, Icon, Marquee, NavLink, PageTabs, ScrollArea, Scroller, Splitter, Toolbar } from "../src";
import { keepInView } from "../src/keepInView";
import { semViolacoes } from "./setup";

describe("ScrollArea, Scroller e Marquee", () => {
  it("ScrollArea entra no Tab e avisa a rolagem", async () => {
    const aoRolar = vi.fn();
    const { container } = render(<ScrollArea aria-label="Lojas" role="region" style={{ height: "var(--cf-list-row-height)" }} onScrollPositionChange={aoRolar}><p>Conteúdo</p></ScrollArea>);
    const area = screen.getByRole("region", { name: "Lojas" });
    expect(area.tabIndex).toBe(0);
    fireEvent.scroll(area, { target: { scrollTop: 30 } });
    expect(aoRolar).toHaveBeenLastCalledWith({ x: 0, y: 30 });
    await semViolacoes(container);
  });

  it("Scroller: setas com nome, fora do Tab, escondidas sem conteúdo a mais", () => {
    render(<Scroller><Button>Panorama</Button></Scroller>);
    const antes = screen.getByRole("button", { name: "Rolar para trás", hidden: true });
    expect(antes.tabIndex).toBe(-1);
    expect(antes.hasAttribute("data-hidden")).toBe(true);
  });

  it("Marquee: a segunda cópia fica escondida do leitor de tela", async () => {
    const { container } = render(<Marquee aria-label="Novidades">Fortaleza +12% · Sobral +4%</Marquee>);
    const faixa = screen.getByRole("marquee", { name: "Novidades" });
    expect(faixa.tabIndex).toBe(0);
    expect(faixa.querySelectorAll("[aria-hidden]")).toHaveLength(1);
    await semViolacoes(container);
  });
});

describe("Toolbar", () => {
  it("uma parada no Tab; setas, Home e End andam", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <Toolbar aria-label="Ações da tabela">
          <Button>Exportar</Button>
          <ActionIcon aria-label="Filtrar"><Icon name="sliders" /></ActionIcon>
          <ActionIcon aria-label="Apagar"><Icon name="trash" /></ActionIcon>
        </Toolbar>
        <Button>Depois</Button>
      </>,
    );
    await user.tab();
    expect(document.activeElement?.textContent).toBe("Exportar");
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Filtrar" }));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Apagar" }));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement?.textContent).toBe("Exportar");
    await user.tab();
    expect(document.activeElement?.textContent).toBe("Depois");
    await semViolacoes(container);
  });
});

describe("AppShell", () => {
  const itens = (avisos?: boolean) => (
    <>
      <AppShell.NavItem href="#painel" icon="dashboard" label="Painel" active />
      <AppShell.NavItem href="#analises" icon="analytics" label="Análises" />
      <AppShell.NavItem href="#avisos" icon="bell" label="Avisos" badge={avisos ? <Badge color="down" variant="filled">3</Badge> : undefined} />
    </>
  );
  it("menu no cabeçalho e abas embaixo, com a seção atual", () => {
    const { container } = render(
      <AppShell>
        <AppShell.Header logo={<span>countify</span>} end={<Button>Conta</Button>}>{itens(true)}</AppShell.Header>
        <AppShell.Main><h1>Painel</h1></AppShell.Main>
        <AppShell.TabBar>{itens(true)}</AppShell.TabBar>
      </AppShell>,
    );
    const menus = screen.getAllByRole("navigation", { name: "Seções" });
    expect(menus).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: "Painel" }).every((l) => l.getAttribute("aria-current") === "page")).toBe(true);
    // a contagem só no cabeçalho
    expect(menus[0]?.textContent).toContain("3");
    expect(menus[1]?.textContent).not.toContain("3");
    expect(screen.getByRole("main")).toBeTruthy();
    expect(container).toBeTruthy();
  });

  it("Sidebar: marca, menu com nome e a pessoa embaixo", async () => {
    const { container } = render(
      <AppShell>
        <AppShell.Sidebar logo={<span>Marca</span>} end={<Button>Conta de Ana</Button>}>
          <NavLink size="sm" label="Ajustes" defaultOpened>
            <NavLink size="sm" href="#lojas" label="Lojas" active />
          </NavLink>
        </AppShell.Sidebar>
        <AppShell.Main><h1>Lojas</h1></AppShell.Main>
      </AppShell>,
    );
    const menu = screen.getByRole("navigation", { name: "Seções" });
    const atual = screen.getByRole("link", { name: "Lojas" });
    expect(menu.contains(atual)).toBe(true);
    expect(atual.getAttribute("aria-current")).toBe("page");
    expect(atual.getAttribute("data-size")).toBe("sm");
    expect(menu.contains(screen.getByRole("button", { name: "Conta de Ana" }))).toBe(false);
    await semViolacoes(container);
  });

  it("o que está na frente fica à vista: rola só a caixa, e só o necessário", () => {
    const em = (r: Partial<DOMRect>) => Object.assign(document.createElement("div"), { getBoundingClientRect: () => r });
    const caixa = em({ top: 100, bottom: 300, left: 0, right: 200 });
    keepInView(caixa, em({ top: 120, bottom: 160, left: 10, right: 90 }));
    expect([caixa.scrollTop, caixa.scrollLeft]).toEqual([0, 0]);
    keepInView(caixa, em({ top: 420, bottom: 460, left: 250, right: 320 }));
    expect([caixa.scrollTop, caixa.scrollLeft]).toEqual([160, 120]);
    keepInView(caixa, em({ top: 40, bottom: 80, left: -50, right: 30 }));
    expect([caixa.scrollTop, caixa.scrollLeft]).toEqual([100, 70]);
  });

  it("Sidebar recolhido: a marca recolhe, o item vira ícone com nome e os filhos abrem ao lado e fecham na escolha", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    const menu = (collapsed: boolean) => (
      <AppShell>
        <AppShell.Sidebar logo={<span>Marca</span>} collapsed={collapsed} onCollapsedChange={onCollapsedChange}>
          <NavLink size="sm" href="#inicio" label="Início" leftSection={<Icon name="dashboard" />} active />
          <NavLink size="sm" label="Ajustes" leftSection={<Icon name="settings" />}>
            <NavLink size="sm" href="#lojas" label="Lojas" />
          </NavLink>
        </AppShell.Sidebar>
      </AppShell>
    );
    const { rerender, baseElement } = render(menu(false));
    await user.click(screen.getByRole("button", { name: "Recolher menu", expanded: true }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);

    const aside = screen.getByRole("complementary");
    expect(aside.hasAttribute("data-animating")).toBe(false);
    rerender(menu(true));
    // fechando: encolhe ainda com os nomes; só no fim vira o menu de ícones, e a marca nova surge
    expect(aside.hasAttribute("data-closing")).toBe(true);
    expect(aside.hasAttribute("data-collapsed")).toBe(false);
    fireEvent.transitionEnd(aside, { propertyName: "width" });
    expect(aside.hasAttribute("data-collapsed")).toBe(true);
    expect(aside.hasAttribute("data-animating")).toBe(true);
    // o fim da animação da marca (no jsdom não há AnimationEvent): vale a folga de 1 s
    await waitFor(() => expect(aside.hasAttribute("data-animating")).toBe(false), { timeout: 1500 });
    expect(screen.getByRole("link", { name: "Início" }).getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("link", { name: "Lojas" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Ajustes" }));
    const ajustes = screen.getByRole("dialog", { name: "Ajustes" });
    const lojas = screen.getByRole("link", { name: "Lojas" });
    expect(ajustes.contains(lojas)).toBe(true);
    expect(lojas.hasAttribute("data-collapsed")).toBe(false);
    await semViolacoes(baseElement);
    await user.click(lojas);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await user.click(screen.getByRole("button", { name: "Abrir menu", expanded: false }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
  });

  it("Sidebar recolhido: um NavLink no pé (end) também vira só o ícone, com o nome para o leitor de tela", () => {
    render(
      <AppShell>
        <AppShell.Sidebar collapsed end={<NavLink size="sm" component="button" type="button" label="Modo escuro" leftSection={<Icon name="moon" />} />}>
          <NavLink size="sm" href="#inicio" label="Início" leftSection={<Icon name="dashboard" />} />
        </AppShell.Sidebar>
      </AppShell>,
    );
    const botao = screen.getByRole("button", { name: "Modo escuro" });
    expect(botao.hasAttribute("data-collapsed")).toBe(true);
    expect(botao.getAttribute("title")).toBe("Modo escuro");
  });

  it("Topbar com as telas abertas: a atual tem aria-current e o X avisa qual fecha", async () => {
    const user = userEvent.setup();
    const fechar = vi.fn();
    const { container } = render(
      <AppShell>
        <AppShell.Body>
          <AppShell.Topbar
            end={<ActionIcon aria-label="Avisos"><Icon name="bell" /></ActionIcon>}
            tabs={
              <PageTabs>
                <PageTabs.Tab href="#lojas" label="Lojas" icon="store" active onClose={fechar} />
                <PageTabs.Tab href="#painel" label="Painel" />
              </PageTabs>
            }
          >
            <Button>Buscar</Button>
          </AppShell.Topbar>
          <AppShell.Main><h1>Lojas</h1></AppShell.Main>
        </AppShell.Body>
      </AppShell>,
    );
    const abas = screen.getByRole("navigation", { name: "Telas abertas" });
    expect(screen.getByRole("banner").contains(abas)).toBe(true);
    expect(screen.getByRole("link", { name: "Lojas" }).getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("button", { name: "Fechar Painel" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Fechar Lojas" }));
    expect(fechar).toHaveBeenCalledOnce();
    await semViolacoes(container);
  });

  it("PageTabs com onReorder: arrastar e Alt + seta reordenam; sem ele, nada arrasta", async () => {
    const user = userEvent.setup();
    function Abas() {
      const [abas, setAbas] = useState(["Lojas", "Usuários", "Contabilistas"]);
      return (
        <PageTabs
          onReorder={(de, para) => {
            const novas = [...abas];
            novas.splice(para, 0, ...novas.splice(de, 1));
            setAbas(novas);
          }}
        >
          {abas.map((a) => (
            <PageTabs.Tab key={a} href={`#${a}`} label={a} />
          ))}
        </PageTabs>
      );
    }
    const { container } = render(<Abas />);
    const nomes = () => screen.getAllByRole("link").map((l) => l.textContent);
    const aba = (nome: string) => screen.getByRole("link", { name: nome }).closest("li") as HTMLLIElement;
    const dataTransfer = { setData: vi.fn(), effectAllowed: "" };
    // o jsdom não põe clientX no evento de arrastar e mede tudo zero: depois é x = 1, antes é x = -1
    const sobre = (nome: string, x: number) => {
      const evento = createEvent.dragOver(aba(nome), { dataTransfer });
      Object.defineProperty(evento, "clientX", { value: x });
      fireEvent(aba(nome), evento);
    };

    // Lojas solta depois de Contabilistas
    fireEvent.dragStart(aba("Lojas"), { dataTransfer });
    expect(aba("Lojas").hasAttribute("data-dragging")).toBe(true);
    sobre("Contabilistas", 1);
    expect(aba("Contabilistas").getAttribute("data-drop")).toBe("after");
    fireEvent.drop(aba("Contabilistas"), { dataTransfer });
    expect(nomes()).toEqual(["Usuários", "Contabilistas", "Lojas"]);
    expect(aba("Lojas").hasAttribute("data-dragging")).toBe(false);

    // Contabilistas solta antes de Usuários
    fireEvent.dragStart(aba("Contabilistas"), { dataTransfer });
    sobre("Usuários", -1);
    expect(aba("Usuários").getAttribute("data-drop")).toBe("before");
    fireEvent.drop(aba("Usuários"), { dataTransfer });
    expect(nomes()).toEqual(["Contabilistas", "Usuários", "Lojas"]);

    // teclado: o foco fica na aba que andou; na ponta, não anda
    const lojas = screen.getByRole("link", { name: "Lojas" });
    expect(lojas.getAttribute("aria-keyshortcuts")).toBe("Alt+ArrowLeft Alt+ArrowRight");
    lojas.focus();
    await user.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    expect(nomes()).toEqual(["Contabilistas", "Lojas", "Usuários"]);
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Lojas" }));
    await user.keyboard("{Alt>}{ArrowLeft}{ArrowLeft}{/Alt}");
    expect(nomes()).toEqual(["Lojas", "Contabilistas", "Usuários"]);
    await semViolacoes(container);
  });

  it("PageTabs com onJoin: o meio de outra aba une (com prévia); as pontas reordenam; a com paired não une", () => {
    const unir = vi.fn();
    const previa = vi.fn();
    const reordenar = vi.fn();
    render(
      <PageTabs onReorder={reordenar} onJoin={unir} onJoinPreview={previa}>
        <PageTabs.Tab href="#a" label="Lojas" />
        <PageTabs.Tab href="#b" label="Usuários" onClose={vi.fn()} />
        <PageTabs.Tab href="#c" label="Contabilistas" paired />
      </PageTabs>,
    );
    const aba = (nome: string) => screen.getByRole("link", { name: nome }).closest("li") as HTMLLIElement;
    const dataTransfer = { setData: vi.fn(), effectAllowed: "" };
    // o jsdom mede tudo zero (largura vira 1): x = 0,5 é o meio, -1 a ponta de antes, 1 a de depois
    const sobre = (nome: string, x: number) => {
      const evento = createEvent.dragOver(aba(nome), { dataTransfer });
      Object.defineProperty(evento, "clientX", { value: x });
      fireEvent(aba(nome), evento);
    };

    fireEvent.dragStart(aba("Lojas"), { dataTransfer });
    sobre("Usuários", 0.5);
    expect(aba("Usuários").getAttribute("data-drop")).toBe("join");
    expect(previa).toHaveBeenLastCalledWith({ from: 0, to: 1 });
    // foi para a ponta: a prévia some e volta a ser reordenar
    sobre("Usuários", 1);
    expect(aba("Usuários").getAttribute("data-drop")).toBe("after");
    expect(previa).toHaveBeenLastCalledWith(null);
    // a aba com paired só reordena
    sobre("Contabilistas", 0.5);
    expect(aba("Contabilistas").getAttribute("data-drop")).toBe("after");
    sobre("Usuários", 0.5);
    fireEvent.drop(aba("Usuários"), { dataTransfer });
    expect(unir).toHaveBeenCalledWith(0, 1);
    // o X só se acende com o mouse andando sobre ele, e apaga com o mouse andando fora: depois de um arrasto o :hover
    // do navegador fica preso no que ficou sob o cursor (Safari)
    const x = screen.getByRole("button", { name: "Fechar Usuários" });
    expect(x.hasAttribute("data-hover")).toBe(false);
    fireEvent.pointerMove(x);
    expect(x.hasAttribute("data-hover")).toBe(true);
    fireEvent.pointerMove(screen.getByRole("link", { name: "Lojas" }));
    expect(x.hasAttribute("data-hover")).toBe(false);
    expect(reordenar).not.toHaveBeenCalled();
    expect(previa).toHaveBeenLastCalledWith(null);
  });

  it("PageTabs sem onReorder: as abas não arrastam", () => {
    render(
      <PageTabs>
        <PageTabs.Tab href="#a" label="Lojas" />
      </PageTabs>,
    );
    const li = screen.getByRole("link", { name: "Lojas" }).closest("li") as HTMLLIElement;
    expect(li.hasAttribute("draggable")).toBe(false);
    expect(screen.getByRole("link", { name: "Lojas" }).hasAttribute("aria-keyshortcuts")).toBe(false);
  });

  // em cada largura só um dos dois menus aparece (CSS), o que o jsdom não aplica: confere cada forma sozinha
  it.each([["cabeçalho", true], ["abas", false]])("acessível com o menu do %s", async (_nome, cabecalho) => {
    const { container } = render(
      <AppShell>
        {cabecalho && <AppShell.Header logo={<span>countify</span>}>{itens(true)}</AppShell.Header>}
        <AppShell.Main><h1>Painel</h1></AppShell.Main>
        {!cabecalho && <AppShell.TabBar>{itens()}</AppShell.TabBar>}
      </AppShell>,
    );
    await semViolacoes(container);
  });
});

describe("Splitter", () => {
  it("setas mudam o tamanho, sem passar do mínimo", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(
      <Splitter defaultSizes={[40, 60]} minSize={20} onSizesChange={aoMudar}>
        <Splitter.Panel>Lista</Splitter.Panel>
        <Splitter.Panel>Detalhe</Splitter.Panel>
      </Splitter>,
    );
    const alca = screen.getByRole("separator", { name: "Redimensionar painéis" });
    expect(alca.getAttribute("aria-valuenow")).toBe("40");
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(aoMudar).toHaveBeenLastCalledWith([45, 55]);
    await user.keyboard("{End}");
    expect(aoMudar).toHaveBeenLastCalledWith([80, 20]);
    await user.keyboard("{Home}");
    expect(aoMudar).toHaveBeenLastCalledWith([20, 80]);
    expect(alca.getAttribute("aria-valuenow")).toBe("20");
    await semViolacoes(container);
  });
});
