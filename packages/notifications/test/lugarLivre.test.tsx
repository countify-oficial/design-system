import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createNotificationsStore, Notifications } from "../src";

// O jsdom não desenha: cada coisa diz onde está em `data-y` (o alto) e `data-h` (a altura), na largura toda.
// `data-x`, se há, é a esquerda dela. A janela tem 768 de altura; o aviso, 40, começa em 700. Sem CSS não há folga: ele encosta no que está embaixo.
const AVISO = { y: 700, h: 40 };
const lugar = (el: Element) => {
  const raiz = el.querySelector('[role="status"]') && el.parentElement;
  if (raiz) return { y: AVISO.y + (parseFloat(raiz.style.translate.split(" ")[1] ?? "0") || 0), h: AVISO.h };
  const { y, h } = (el as HTMLElement).dataset;
  return y === undefined ? undefined : { y: Number(y), h: Number(h) };
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const l = lugar(this);
    return l ? new DOMRect(Number((this as HTMLElement).dataset["x"] ?? 0), l.y, 300, l.h) : new DOMRect();
  });
  document.elementsFromPoint = (x, y) => [...document.querySelectorAll("[data-y]")].filter((el) => { const l = lugar(el); return l && y >= l.y && y <= l.y + l.h && x >= Number((el as HTMLElement).dataset["x"] ?? 0); }).reverse();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const coisa = (y: number, h = 40) => ({ "data-y": y, "data-h": h });
function abrir(tela: React.ReactNode) {
  const store = createNotificationsStore();
  const { rerender } = render(<>{tela}<Notifications store={store} /></>);
  act(() => {
    store.show({ message: "Salvo", autoClose: false });
  });
  return { store, trocar: (outra: React.ReactNode) => rerender(<>{outra}<Notifications store={store} /></>) };
}
/** Com a folga de 8 px que o CSS dá. */
function abrirComFolga(tela: React.ReactNode) {
  const folga = document.head.appendChild(document.createElement("style"));
  folga.textContent = "[data-cf-portal] > div { row-gap: 8px }";
  abrir(tela);
  folga.remove();
}
const topo = () => screen.getByRole("status").parentElement?.getBoundingClientRect().top;
const passar = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe("o lugar do aviso", () => {
  it("sem nada embaixo, fica no lugar de sempre", () => {
    abrir(<button {...coisa(100)}>Salvar</button>);
    expect(topo()).toBe(700);
  });

  it("com um botão embaixo, sobe até o primeiro espaço livre", () => {
    abrir(<><button {...coisa(660)}>Enviar</button><button {...coisa(710)}>Excluir</button></>);
    expect(topo()).toBe(620);
  });

  it("sem nenhum aviso à vista, não procura lugar", () => {
    const store = createNotificationsStore();
    store.show({ message: "Salvo" });
    render(<Notifications store={store} limit={0} />);
    expect(document.querySelector<HTMLElement>("[data-cf-portal] > div")?.style.translate).toBe("");
  });

  it("na lista cheia, acha o vão em que ele cabe justo, mesmo fora do passo", () => {
    // só entre 601 e 641 não há botão
    abrir(<><button {...coisa(641, 120)}>Loja Centro</button><button {...coisa(0, 601)}>Loja Norte</button></>);
    expect(topo()).toBe(601);
  });

  it("sem vão para a folga, encosta nos botões em vez de cobrir um", () => {
    abrirComFolga(<><button {...coisa(645, 120)}>Loja Centro</button><button {...coisa(0, 601)}>Loja Norte</button></>);
    expect(topo()).toBe(605);
  });

  it("sem vão para a folga, também encosta de lado", () => {
    abrirComFolga(<><button {...coisa(700)}>Salvar</button><button data-x="305" {...coisa(0, 768)}>Menu</button></>);
    expect(topo()).toBe(660);
  });

  it("sem espaço até o meio da tela, cobre um campo de digitar, nunca um botão", () => {
    abrir(<><button {...coisa(700, 60)}>Salvar</button><input {...coisa(200, 480)} /></>);
    expect(topo()).toBe(660);
  });

  it("por cima de um campo, ainda deixa a folga até o botão", () => {
    abrirComFolga(<><button {...coisa(700, 60)}>Salvar</button><input {...coisa(200, 492)} /></>);
    expect(topo()).toBe(652);
  });

  it("do botão que a rolagem corta, sobe só até sair da parte à vista", () => {
    // vai de 300 a 760, mas até 610 está atrás de outra coisa
    abrir(<><button {...coisa(300, 460)}>Loja Centro</button><div {...coisa(300, 310)} /></>);
    expect(topo()).toBe(568);
  });

  it.each([
    ["uma tira embaixo", 435, 300, [[435, 272]], 663],
    ["uma tira em cima", 705, 300, [[735, 270]], 665],
    ["só o meio", 690, 60, [[690, 20], [730, 20]], 666],
  ])("do botão alto com %s à vista, não cobre essa parte", (_nome, y, h, porCima, esperado) => {
    abrir(<><button {...coisa(y, h)}>Loja Centro</button>{porCima.map(([de, alto]) => <div key={de} {...coisa(de ?? 0, alto)} />)}</>);
    expect(topo()).toBe(esperado);
  });

  it("do botão que só aparece por uma fresta, a parte escondida não conta", () => {
    abrir(<><button {...coisa(300, 460)}>Loja Centro</button><div {...coisa(300, 229)} /><div {...coisa(531, 229)} /></>);
    expect(topo()).toBe(700);
  });

  it.each([
    ["a caixa de marcar", <input key="x" type="checkbox" {...coisa(300, 460)} />],
    ["o item da árvore", <div key="x" role="treeitem" aria-selected={false} {...coisa(300, 460)} />],
    ["o dia do calendário", <div key="x" role="gridcell" tabIndex={-1} {...coisa(300, 460)} />],
    ["o texto da caixa de marcar", <div key="x"><input id="c" type="checkbox" /><label htmlFor="c" {...coisa(300, 460)}>Ativo</label></div>],
  ])("%s vale como botão", (_nome, alvo) => {
    abrir(alvo);
    expect(topo()).toBe(260);
  });

  it("a casa da planilha vale como campo: a grade cheia não manda o aviso para o alto", () => {
    abrir(<table><tbody><tr><td role="gridcell" tabIndex={-1} {...coisa(100, 660)} /></tr></tbody></table>);
    expect(topo()).toBe(700);
  });

  it("o nome de um campo de digitar não conta", () => {
    abrir(<div><label htmlFor="c" {...coisa(700)}>Descrição</label><input id="c" /></div>);
    expect(topo()).toBe(700);
  });

  it("o campo em que a pessoa digita não se cobre", async () => {
    abrir(<input {...coisa(300, 460)} />);
    expect(topo()).toBe(700);
    act(() => screen.getByRole("textbox").focus());
    await passar(200);
    expect(topo()).toBe(260);
  });

  it("o botão cortado pela borda da rolagem, com a metade de baixo à vista, conta", () => {
    abrir(<><button {...coisa(700)}>Salvar</button><div {...coisa(690, 36)} /></>);
    expect(topo()).toBeLessThan(700);
  });

  it("o botão com só a ponta esquerda à vista conta", () => {
    abrir(<><button {...coisa(700)}>Salvar</button><div data-x="100" {...coisa(690, 60)} /></>);
    expect(topo()).toBe(660);
  });

  it("o que está atrás de uma janela não conta", () => {
    abrir(<><button {...coisa(700)}>Salvar</button><div {...coisa(0, 768)} /></>);
    expect(topo()).toBe(700);
  });

  it("quem rola a tela com o aviso aberto: procura de novo quando a rolagem para", async () => {
    abrir(<button {...coisa(710)}>Salvar</button>);
    const botao = screen.getByRole("button");
    botao.dataset["y"] = "100";
    fireEvent.scroll(window);
    await passar(100);
    fireEvent.scroll(window);
    await passar(100);
    expect(topo()).toBe(670);
    await passar(50);
    expect(topo()).toBe(700);
  });

  it("a tela troca embaixo do aviso: procura de novo", async () => {
    const { trocar } = abrir(<p>Carregando</p>);
    expect(topo()).toBe(700);
    trocar(<button {...coisa(710)}>Novo</button>);
    await passar(200);
    expect(topo()).toBe(670);
  });

  it("uma seção se abre só por atributo, sem trocar filhos: procura de novo; e outra vez quando a animação acaba", async () => {
    abrir(<div data-testid="secao"><button {...coisa(100)}>Salvar</button></div>);
    const botao = screen.getByRole("button");
    botao.dataset["y"] = "710";
    screen.getByTestId("secao").setAttribute("data-open", "true");
    await passar(200);
    expect(topo()).toBe(670);
    botao.dataset["y"] = "690";
    fireEvent.transitionEnd(screen.getByTestId("secao"));
    await passar(200);
    expect(topo()).toBe(650);
  });

  it("com o mouse em cima, não foge; procura quando ele sai", async () => {
    abrir(<button {...coisa(100)}>Salvar</button>);
    const raiz = screen.getByRole("status").closest("[data-cf-portal] > div") ?? document.body;
    fireEvent.pointerEnter(raiz);
    screen.getByRole("button").dataset["y"] = "710";
    fireEvent.scroll(window);
    await passar(200);
    expect(topo()).toBe(700);
    fireEvent.pointerLeave(raiz);
    await passar(200);
    expect(topo()).toBe(670);
  });

  it("com o foco nele, não foge; procura quando a pessoa sai", async () => {
    const { store } = abrir(<button {...coisa(100)}>Salvar</button>);
    act(() => {
      store.show({ message: "Excluído", action: <button>Desfazer</button> });
      store.hide("aviso-1");
    });
    await passar(0);
    const desfazer = screen.getByRole("button", { name: "Desfazer" });
    act(() => desfazer.focus());
    screen.getByRole("button", { name: "Salvar" }).dataset["y"] = "710";
    fireEvent.scroll(window);
    await passar(200);
    expect(topo()).toBe(700);
    act(() => desfazer.blur());
    await passar(200);
    expect(topo()).toBe(670);
  });
});
