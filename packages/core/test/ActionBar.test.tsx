import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ActionBar, Button, DataTable, Modal } from "../src";
import { semViolacoes } from "./setup";

// o jsdom não mede: 10 por letra, 40 no ⋯, 100 na contagem; sem vão nem recuo. A janela tem 1024, e a barra fica no meio dela
const larguraDe = (el: Element): number => {
  if (el.getAttribute("role") === "toolbar") return [...el.children].reduce((s, f) => s + larguraDe(f), 0);
  if (el.getAttribute("data-action-bar") === "more") return 40;
  if (el.hasAttribute("hidden") && !el.hasAttribute("data-action-bar")) return 0;
  return el.tagName !== "BUTTON" ? 100 : el.textContent.length * 10;
};
let centro = 512;
beforeEach(() => {
  centro = 512;
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1024);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const width = larguraDe(this);
    return new DOMRect(centro - width / 2, 0, width, 40);
  });
  // como o Chrome: quem se esconde perde o foco na hora, antes dos efeitos
  // eslint-disable-next-line @typescript-eslint/unbound-method -- vai com o .call
  const por = Element.prototype.setAttribute;
  vi.spyOn(Element.prototype, "setAttribute").mockImplementation(function (this: Element, nome, valor) {
    por.call(this, nome, valor);
    if (nome === "hidden" && this.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  });
});
afterEach(() => vi.restoreAllMocks());

const barra = () => screen.getByRole("toolbar");
/** Os botões à vista na barra. */
const naBarra = () => within(barra()).getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent);
const mais = () => screen.getByRole("button", { name: "Mais ações" });
const Barra = ({ max, children }: { max: number; children: ReactNode }) => (
  <ActionBar opened aria-label="Ações das lojas" style={{ maxWidth: max }}>
    <span>3 lojas</span>
    {children}
  </ActionBar>
);
const tres = (ao: (qual: string) => void = () => undefined) => (
  <>
    <Button variant="subtle" onClick={() => ao("Ativar")}>Ativar</Button>
    <>
      <Button variant="subtle" onClick={() => ao("Inativar")}>Inativar</Button>
      {false}
    </>
    <Button variant="subtle" color="down" onClick={() => ao("Apagar")}>Apagar</Button>
  </>
);

describe("ActionBar: o que não cabe vai para o ⋯", () => {
  it("se tudo cabe, nada muda; se falta 1 px, as últimas vão para o ⋯, na ordem", async () => {
    // 100 + 60 + 80 + 60
    const { rerender } = render(<Barra max={300}>{tres()}</Barra>);
    expect(naBarra()).toEqual(["Ativar", "Inativar", "Apagar"]);
    rerender(<Barra max={299}>{tres()}</Barra>);
    expect(naBarra()).toEqual(["Ativar", "Inativar", "Mais ações"]);
    // 100 + 60 + 40: a segunda não cabe com o ⋯
    rerender(<Barra max={279}>{tres()}</Barra>);
    expect(naBarra()).toEqual(["Ativar", "Mais ações"]);
    await userEvent.click(mais());
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["Inativar", "Apagar"]);
    await userEvent.keyboard("{Escape}");
    rerender(<Barra max={300}>{tres()}</Barra>);
    expect(naBarra()).toEqual(["Ativar", "Inativar", "Apagar"]);
  });

  it("uma ação só fica sempre à vista, sem o ⋯", () => {
    render(<Barra max={120}><Button>Usar a regra do grupo</Button></Barra>);
    expect(naBarra()).toEqual(["Usar a regra do grupo"]);
  });

  it("fora do meio da janela, conta só o que cabe até a borda mais perto", () => {
    centro = 145;
    render(<Barra max={1024}>{tres()}</Barra>);
    expect(naBarra()).toEqual(["Ativar", "Inativar", "Mais ações"]);
  });

  it("a janela que muda de largura dobra e desdobra, e o foco não se perde", () => {
    render(<Barra max={1024}>{tres()}</Barra>);
    act(() => screen.getByRole("button", { name: "Apagar" }).focus());
    centro = 125;
    act(() => void window.dispatchEvent(new Event("resize")));
    expect(document.activeElement).toBe(mais());
    centro = 512;
    act(() => void window.dispatchEvent(new Event("resize")));
    expect(naBarra()).toEqual(["Ativar", "Inativar", "Apagar"]);
    expect(document.activeElement?.textContent).toBe("Apagar");
  });

  it("saindo, a barra não muda: sem a contagem caberia tudo, e os botões pulariam", () => {
    const tela = (opened: boolean) => (
      <ActionBar opened={opened} aria-label="Ações das lojas" style={{ maxWidth: 279 }}>
        {opened && <span>3 lojas</span>}
        {tres()}
      </ActionBar>
    );
    const { rerender } = render(tela(true));
    expect(naBarra()).toEqual(["Ativar", "Mais ações"]);
    rerender(tela(false));
    expect(naBarra()).toEqual(["Ativar", "Mais ações"]);
  });

  it("a janela alarga com o menu aberto: ele fecha, o foco vai à barra, e o menu não reabre sozinho ao estreitar", async () => {
    centro = 125;
    render(<Barra max={1024}>{tres()}</Barra>);
    const mudar = async (para: number) => {
      centro = para;
      act(() => void window.dispatchEvent(new Event("resize")));
      await act(() => new Promise((r) => setTimeout(r, 300)));
    };
    await userEvent.click(mais());
    // o menu pega o foco um quadro depois de abrir
    await vi.waitFor(() => expect(screen.getByRole("menu").contains(document.activeElement)).toBe(true));
    await mudar(512);
    expect(screen.queryAllByRole("menuitem")).toEqual([]);
    expect(document.activeElement?.textContent).toBe("Apagar");
    await mudar(125);
    expect(screen.queryAllByRole("menuitem")).toEqual([]);
  });

  it("com as ações desligadas ninguém recebe o foco, e o menu fecha do mesmo jeito", async () => {
    centro = 100;
    render(<Barra max={1024}><Button disabled>Ativar</Button><Button disabled>Apagar</Button></Barra>);
    const mudar = async (para: number) => {
      centro = para;
      act(() => void window.dispatchEvent(new Event("resize")));
      await act(() => new Promise((r) => setTimeout(r, 300)));
    };
    await userEvent.click(mais());
    await mudar(512);
    await mudar(100);
    expect(screen.queryAllByRole("menuitem")).toEqual([]);
  });

  it("o ref e o id do botão continuam do botão, também com o menu aberto", async () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Barra max={150}><Button>Ativar</Button><Button ref={ref} id="apagar">Apagar</Button></Barra>);
    const botao = ref.current;
    expect(botao).not.toBeNull();
    await userEvent.click(mais());
    expect(document.querySelectorAll("#apagar").length).toBe(1);
    await userEvent.keyboard("{Escape}");
    await act(() => new Promise((r) => setTimeout(r, 300)));
    expect(ref.current).toBe(botao);
  });

  it("o botão que a tela escondeu não conta na largura nem aparece no menu", async () => {
    const filhos = <><Button>Ativar</Button><Button hidden>Inativar tudo</Button><Button>Apagar</Button></>;
    const { rerender } = render(<Barra max={220}>{filhos}</Barra>);
    expect(naBarra()).toEqual(["Ativar", "Apagar"]);
    rerender(<Barra max={219}>{filhos}</Barra>);
    await userEvent.click(mais());
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["Apagar"]);
  });

  it("no ⋯, a ação leva o clique, a cor, o desligado e o ocupado; o que não é Button fica à vista", async () => {
    const ao = vi.fn();
    render(
      <Barra max={210}>
        <Button>Ativar</Button>
        <Button color="down" onClick={ao} leftSection={<i data-testid="icone" />}>Apagar</Button>
        <Button disabled>Copiar</Button>
        <Button loading>Marcar todos</Button>
        <a href="#ajuda">Ajuda</a>
      </Barra>,
    );
    expect(naBarra()).toEqual(["Mais ações"]);
    expect(screen.getByRole("link", { name: "Ajuda" })).toBeDefined();
    expect(mais().getAttribute("aria-busy")).toBe("true");
    await userEvent.click(mais());
    const item = (name: string) => screen.getByRole("menuitem", { name });
    expect(within(item("Apagar")).getByTestId("icone")).toBeDefined();
    expect(item("Apagar").style.getPropertyValue("--item-color")).toBe("var(--cf-color-down)");
    expect(["Copiar", "Marcar todos"].map((n) => (item(n) as HTMLButtonElement).disabled)).toEqual([true, true]);
    await userEvent.click(item("Apagar"));
    expect(ao).toHaveBeenCalledTimes(1);
  });

  it("teclado e leitor de tela: abre com Enter, anda com as setas, Esc volta ao ⋯", async () => {
    const ao = vi.fn();
    const { baseElement } = render(<Barra max={279}>{tres(ao)}</Barra>);
    const user = userEvent.setup();
    act(() => mais().focus());
    expect([mais().getAttribute("aria-haspopup"), mais().getAttribute("aria-expanded")]).toEqual(["menu", "false"]);
    await user.keyboard("{Enter}");
    expect(mais().getAttribute("aria-expanded")).toBe("true");
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe("Inativar"));
    await semViolacoes(baseElement);
    await user.keyboard("{Escape}");
    await vi.waitFor(() => expect(document.activeElement).toBe(mais()));
    await user.keyboard("{Enter}");
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe("Inativar"));
    await user.keyboard("{ArrowDown}{Enter}");
    expect(ao.mock.calls).toEqual([["Apagar"]]);
    expect(document.activeElement).toBe(mais());
  });

  function Tabela({ janela }: { janela: boolean }) {
    const [ids, setIds] = useState<string[]>([]);
    const [aberta, setAberta] = useState(false);
    const agir = () => {
      setIds([]);
      setAberta(false);
    };
    return (
      <>
        <DataTable
          columns={[{ key: "nome", title: "Loja" }]}
          rows={[{ id: "1", nome: "Orla" }, { id: "2", nome: "Centro" }]}
          getRowId={(l) => l.id}
          selectable
          selectedIds={ids}
          onSelectedIdsChange={setIds}
          actions={tres(janela ? () => setAberta(true) : agir)}
        />
        <Modal opened={aberta} onClose={() => setAberta(false)} title="Apagar?">
          <Button onClick={agir}>Confirmar</Button>
        </Modal>
      </>
    );
  }
  it.each([[false], [true]])("na DataTable, a ação do ⋯ desmarca e o foco volta à linha (com janela: %s)", async (janela) => {
    centro = 100;
    render(<Tabela janela={janela} />);
    const user = userEvent.setup();
    const linha = screen.getByRole("checkbox", { name: "Selecionar Centro" });
    act(() => linha.focus());
    await user.keyboard(" ");
    act(() => mais().focus());
    await user.keyboard("{Enter}");
    await vi.waitFor(() => expect(document.activeElement?.getAttribute("role")).toBe("menuitem"));
    await user.keyboard("{Enter}");
    if (janela) {
      act(() => screen.getByRole("button", { name: "Confirmar" }).focus());
      await user.keyboard("{Enter}");
    }
    await vi.waitFor(() => expect(document.activeElement).toBe(linha));
    // o menu acaba de sair depois disso, e não puxa o foco de volta
    await act(() => new Promise((r) => setTimeout(r, 300)));
    expect(document.activeElement).toBe(linha);
  });
});
