import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { DataTable, type DataTableProps } from "../src";

interface Loja {
  id: string;
  nome: string;
}
const lojas = (n: number, prefixo = "Loja") => Array.from({ length: n }, (_, i) => ({ id: `${prefixo}${String(i + 1)}`, nome: `${prefixo} ${String(i + 1)}` }));
const nomes = () => [...document.querySelectorAll("tbody th")].map((c) => c.textContent);

/**
 * O que o navegador desenharia: a tabela começa a 100 da janela; cabeçalho de 40, bordas 2, páginas 36; as linhas, 40 ou a de
 * `altas` (em fichas, 120). Ela ocupa a largura do `painel`, que mostra uma barra de rolagem de `barra` quando ela passa da base;
 * uma linha mais larga do que isso (`largas`) a põe em fichas.
 */
const padrao = { altura: 800, largura: 1000, barra: 0, zoom: 1, escondida: false, altas: {} as Record<string, number>, largas: {} as Record<string, number> };
const tela = { ...padrao };
const janelaDeVerdade = window.innerHeight;
let observadores: (() => void)[] = [];
let quadro = 0;
const quadros = new Map<number, FrameRequestCallback>();
/** O navegador desenha o quadro seguinte. */
const outroQuadro = () =>
  act(() => {
    const deste = [...quadros.values()];
    quadros.clear();
    deste.forEach((fn) => fn(0));
  });
/** Algo mudou de tamanho: os ResizeObserver avisam, a tabela se refaz no quadro seguinte, e eles avisam de novo. */
function avisarLargura() {
  for (let i = 0; i < 2; i++) {
    observadores.forEach((fn) => fn());
    outroQuadro();
  }
}

function mudarJanela(altura: number) {
  tela.altura = altura;
  window.innerHeight = altura;
  fireEvent(window, new Event("resize"));
  outroQuadro();
}

type Corpo = HTMLTableSectionElement;
const corpoDe = (e: Element) => e.querySelector<Corpo>(":scope > table > tbody");
const nomeDa = (r: HTMLTableRowElement) => r.querySelector("th")?.textContent ?? "";
const emFichas = (e: Element) => !!e.closest("[data-list]");
const daLinha = (r: HTMLTableRowElement) => (emFichas(r) ? 120 : (tela.altas[nomeDa(r)] ?? 40));
const doCorpo = (t: Corpo) => [...t.rows].reduce((s, r) => s + daLinha(r), 0);
const daMoldura = (corpo: Corpo) => (emFichas(corpo) ? 2 : 42) + doCorpo(corpo);
/** A largura do que há no painel, já sem a barra. */
function larguraUtil() {
  const corpo = document.querySelector<Corpo>("[data-narrow] > div > table > tbody");
  const paginas = document.querySelector("[data-pages]") ? 36 : 0;
  return tela.largura - (corpo && 100 + daMoldura(corpo) + paginas > tela.altura ? tela.barra : 0);
}

beforeEach(() => {
  Object.assign(tela, padrao, { altas: {}, largas: {} });
  window.innerHeight = 800;
  observadores = [];
  quadros.clear();
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => {
    quadros.set(++quadro, fn);
    return quadro;
  });
  vi.stubGlobal("cancelAnimationFrame", (n: number) => quadros.delete(n));
  document.head.append(Object.assign(document.createElement("style"), { id: "fichas", textContent: "[data-list] thead { display: none }" }));
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    let height = 0;
    let top = 0;
    const corpo = corpoDe(this);
    if (this.tagName === "TBODY") height = doCorpo(this as Corpo);
    else if (this.tagName === "TR") height = daLinha(this as HTMLTableRowElement);
    else if (this.tagName === "THEAD") height = 40;
    else if (this.hasAttribute("data-pages")) height = 36;
    else if (corpo) [top, height] = [100 / tela.zoom, daMoldura(corpo)];
    return (tela.escondida ? { top: 0, height: 0 } : { top: top * tela.zoom, height: height * tela.zoom }) as DOMRect;
  });
  const largura = (nome: "offsetWidth" | "clientWidth" | "scrollWidth", de: (e: HTMLElement) => number) =>
    vi.spyOn(HTMLElement.prototype, nome as "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return tela.escondida ? 0 : de(this);
    });
  largura("offsetWidth", (e) => (e.dataset.testid === "painel" ? tela.largura : corpoDe(e) ? larguraUtil() / tela.zoom : 0));
  largura("clientWidth", (e) => (e.dataset.testid === "painel" || corpoDe(e) ? larguraUtil() / tela.zoom : 0));
  largura("scrollWidth", (e) => Math.max(e.clientWidth, ...(emFichas(e) ? [] : [...(corpoDe(e)?.rows ?? [])].map((r) => tela.largas[nomeDa(r)] ?? 0))));
  Object.defineProperty(Element.prototype, "currentCSSZoom", { configurable: true, get: () => tela.zoom });
  vi.stubGlobal("ResizeObserver", class {
    constructor(private readonly fn: () => void) {}
    observe() {
      observadores.push(this.fn);
    }
    disconnect() {
      observadores = observadores.filter((fn) => fn !== this.fn);
    }
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "currentCSSZoom");
  document.getElementById("fichas")?.remove();
  window.innerHeight = janelaDeVerdade;
});

/** A tabela dentro do que rola na tela. */
const noPainel = (outras: Partial<DataTableProps<Loja>> & { rows: Loja[] }) => (
  <div data-testid="painel">
    <DataTable {...props(outras.rows)} {...outras} />
  </div>
);
const props = (rows: Loja[]): DataTableProps<Loja> => ({ columns: [{ key: "nome", title: "Loja" }], rows, getRowId: (l) => l.id, pageSize: "fit", defaultSort: null, "aria-label": "Lojas" });

describe('DataTable pageSize="fit"', () => {
  it("as linhas que cabem, refeitas ao mudar a janela; avisa o número; sem seletor; no mínimo 3", () => {
    const onPageSizeChange = vi.fn();
    render(<DataTable {...props(lojas(100))} pageSizeOptions={[25, 50]} onPageSizeChange={onPageSizeChange} />);
    // (800 − 100 − 42 − 36) / 40 = 15,5
    expect(nomes()).toHaveLength(15);
    expect(onPageSizeChange).toHaveBeenLastCalledWith(15);
    expect(screen.queryByRole("combobox", { name: "Linhas por página" })).toBeNull();
    mudarJanela(420);
    expect(nomes()).toHaveLength(6);
    expect(onPageSizeChange).toHaveBeenLastCalledWith(6);
    mudarJanela(200);
    expect(nomes()).toHaveLength(3);
    mudarJanela(1600);
    expect(nomes()).toHaveLength(35);
  });

  it("de fichas a tabela com as mesmas linhas e a mesma janela: conta de novo", () => {
    // a tela tira colunas ao saber a largura, e a lista curta, contada em fichas (20), ficava inteira e rolava
    tela.largas = { "Loja 1": 2000 };
    window.innerHeight = tela.altura = 420;
    render(noPainel({ rows: lojas(10), narrowLayout: "list" }));
    expect(nomes()).toHaveLength(10);
    tela.largas = {};
    avisarLargura();
    expect(nomes()).toHaveLength(6);
  });

  it("a letra que chega depois: conta de novo com ela, em tabela e em fichas", async () => {
    // só responde a quem pede a letra: o Safari não manda o loadingdone
    let entregar = () => {};
    let letra = Promise.resolve();
    Object.defineProperty(document, "fonts", { configurable: true, value: { load: () => letra } });
    document.documentElement.style.setProperty("--cf-font-sans", "Roboto");
    onTestFinished(() => {
      Reflect.deleteProperty(document, "fonts");
      document.documentElement.style.removeProperty("--cf-font-sans");
    });
    const abrir = () => {
      letra = new Promise((ok) => (entregar = ok));
      return render(noPainel({ rows: lojas(100), narrowLayout: "list" }));
    };
    const chegou = async () => {
      entregar();
      await act(() => new Promise((ok) => setTimeout(ok)));
      outroQuadro();
      outroQuadro();
    };
    // a provisória é mais alta: 622 / 60 = 10
    tela.altas = Object.fromEntries(lojas(100).map((l) => [l.nome, 60]));
    const { unmount } = abrir();
    expect(nomes()).toHaveLength(10);
    tela.altas = {};
    await chegou();
    expect(nomes()).toHaveLength(15);
    unmount();
    // e mais larga: as colunas não cabiam
    tela.largas = { "Loja 1": 2000 };
    abrir();
    expect(nomes()).toHaveLength(20);
    tela.largas = {};
    await chegou();
    expect(nomes()).toHaveLength(15);
  });

  it("a linha alta ocupa o lugar dela, e não encolhe a tabela", () => {
    // 622 de espaço: 100 + 13 × 40 = 620. Pela altura da mais alta, seriam 6
    tela.altas = { "Loja 2": 100 };
    render(<DataTable {...props(lojas(100))} />);
    expect(nomes()).toHaveLength(14);
  });

  it("a linha alta que não cabe na sobra não entra e sai sem parar", () => {
    // 15 × 40 = 600: na sobra de 62 (a página maior) caberia mais uma de 40, mas a 16ª tem 90
    tela.altas = { "Loja 16": 90 };
    const onPageSizeChange = vi.fn();
    render(<DataTable {...props(lojas(100))} onPageSizeChange={onPageSizeChange} />);
    mudarJanela(850);
    expect(nomes()).toHaveLength(15);
    const pedidos = onPageSizeChange.mock.calls.length;
    avisarLargura();
    expect(onPageSizeChange).toHaveBeenCalledTimes(pedidos);
    expect(pedidos).toBeLessThan(6);
  });

  it("a lista que cabe inteira sem o rodapé das páginas aparece inteira", () => {
    // sem os 36 das páginas (e sem vão), cabem 16,45
    const { rerender } = render(<DataTable {...props(lojas(16))} />);
    expect(nomes()).toHaveLength(16);
    expect(screen.queryByRole("navigation")).toBeNull();
    rerender(<DataTable {...props(lojas(17))} />);
    expect(nomes()).toHaveLength(15);
    expect(screen.getByText("1–15 de 17")).toBeTruthy();
  });

  it("no servidor: a página 2 fica com o tamanho da 1, e a janela que mudou continua na página da primeira linha à vista", () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    const doServidor = { ...props([]), manual: true, total: 100, onPageChange, onPageSizeChange };
    const { rerender } = render(<DataTable {...doServidor} rows={lojas(15)} page={1} />);
    expect(onPageSizeChange.mock.calls).toEqual([[15]]);
    tela.altas = { "Loja 20": 200, "Loja 21": 200 };
    rerender(<DataTable {...doServidor} rows={lojas(100).slice(30, 45)} page={3} />);
    rerender(<DataTable {...doServidor} rows={lojas(100).slice(15, 30)} page={2} />);
    expect(onPageSizeChange).toHaveBeenCalledTimes(1);
    expect(onPageChange).not.toHaveBeenCalled();
    tela.altas = {};
    rerender(<DataTable {...doServidor} rows={lojas(100).slice(30, 45)} page={3} />);
    // cabem 5: a linha 31 passa a ser a primeira da 7
    mudarJanela(400);
    expect(onPageSizeChange).toHaveBeenLastCalledWith(5);
    expect(onPageChange).toHaveBeenLastCalledWith(7);
  });

  it("no servidor: outro filtro mede de novo; a busca que cabe inteira e a que ainda carrega não pedem outro tamanho", () => {
    const onPageSizeChange = vi.fn();
    const doServidor = { ...props([]), manual: true, onPageSizeChange };
    const { rerender } = render(<DataTable {...doServidor} rows={lojas(15)} total={100} />);
    rerender(<DataTable {...doServidor} rows={lojas(15)} total={100} loading />);
    rerender(<DataTable {...doServidor} rows={lojas(4, "Bahia")} total={4} />);
    rerender(<DataTable {...doServidor} rows={[]} total={0} />);
    expect(onPageSizeChange.mock.calls).toEqual([[15]]);
    tela.altas = Object.fromEntries(lojas(30, "Recife").map((l) => [l.nome, 60]));
    rerender(<DataTable {...doServidor} rows={lojas(15, "Recife")} total={30} />);
    expect(onPageSizeChange).toHaveBeenLastCalledWith(10);
  });

  it("no servidor: a trava das linhas de um filtro não vale para as de outro (E77)", () => {
    mudarJanela(850);
    tela.altas = { "Loja 16": 90 };
    const onPageSizeChange = vi.fn();
    const doServidor = { ...props([]), manual: true, total: 100, onPageSizeChange };
    const { rerender } = render(<DataTable {...doServidor} rows={lojas(15)} />);
    rerender(<DataTable {...doServidor} rows={lojas(16)} />);
    rerender(<DataTable {...doServidor} rows={lojas(15)} />);
    expect(onPageSizeChange.mock.calls).toEqual([[16], [15]]);
    rerender(<DataTable {...doServidor} rows={lojas(15, "Bahia")} />);
    expect(onPageSizeChange).toHaveBeenLastCalledWith(16);
  });

  it("escondida (outra aba da tela), fica com o padrão e mede quando aparece", () => {
    tela.escondida = true;
    const onPageSizeChange = vi.fn();
    render(<DataTable {...props(lojas(100))} onPageSizeChange={onPageSizeChange} />);
    expect(nomes()).toHaveLength(20);
    tela.escondida = false;
    avisarLargura();
    expect(nomes()).toHaveLength(15);
    tela.escondida = true;
    avisarLargura();
    expect(onPageSizeChange.mock.calls).toEqual([[20], [15]]);
  });

  it("arrastar a janela aos poucos não leva a pessoa para trás; outra lista começa do começo", () => {
    const { rerender } = render(<DataTable {...props(lojas(200))} defaultPage={5} />);
    // a primeira conta sai da página 5 de 20 linhas; ir e voltar põe a pessoa no começo da 5 de 15
    fireEvent.click(screen.getByLabelText("Próxima página"));
    fireEvent.click(screen.getByLabelText("Página anterior"));
    expect(nomes()[0]).toBe("Loja 61");
    for (const altura of [770, 730, 690, 640, 590, 530, 470, 520, 580, 650, 700, 760, 1100, 800]) {
      mudarJanela(altura);
      expect(nomes()).toContain("Loja 61");
    }
    expect(nomes()).toHaveLength(15);
    expect(nomes()[0]).toBe("Loja 61");
    // o lugar que vale é o da página em que a pessoa está agora
    fireEvent.click(screen.getByLabelText("Próxima página"));
    mudarJanela(470);
    expect(nomes()).toContain("Loja 76");
    mudarJanela(20_000);
    expect(nomes()).toHaveLength(200);
    rerender(<DataTable {...props(lojas(200, "Recife"))} />);
    mudarJanela(470);
    expect(nomes()[0]).toBe("Recife 1");
  });

  it("a linha comprida depois da 20ª, que põe a tabela em fichas, não a faz ir e voltar", () => {
    // janela alta: as 60 caberiam, mas com a 25ª a tabela vira fichas, de 20 em 20, e sem ela volta a ser tabela
    tela.altura = window.innerHeight = 2900;
    tela.largas = { "Loja 25": 1400 };
    const onPageSizeChange = vi.fn();
    render(<DataTable {...props(lojas(60))} narrowLayout="list" onPageSizeChange={onPageSizeChange} />);
    avisarLargura();
    expect(nomes()).toHaveLength(20);
    expect(document.querySelector("[data-list]")).toBeNull();
    expect(onPageSizeChange.mock.calls.length).toBeLessThan(4);
  });

  it('"Próxima" e "Anterior" levam à página pedida, com linha comprida ou alta e a barra de rolagem que estreita a tabela', () => {
    tela.barra = 15;
    tela.largas = { "Loja 16": 1400 };
    tela.altas = { "Loja 25": 200, "Loja 50": 200 };
    render(noPainel({ rows: lojas(100), narrowLayout: "list" }));
    for (const [botao, primeira] of [[/próxima/i, "Loja 21"], [/próxima/i, "Loja 41"], [/anterior/i, "Loja 21"], [/anterior/i, "Loja 1"]] as const) {
      fireEvent.click(screen.getByRole("button", { name: botao }));
      avisarLargura();
      expect(nomes()[0]).toBe(primeira);
    }
  });

  it("a linha alta que faz a barra de rolagem aparecer não entra e sai sem parar", () => {
    tela.barra = 15;
    tela.altas = { "Loja 16": 90 };
    tela.altura = window.innerHeight = 850;
    const onPageSizeChange = vi.fn();
    render(noPainel({ rows: lojas(100), onPageSizeChange }));
    for (let i = 0; i < 5; i++) avisarLargura();
    expect(nomes()).toHaveLength(15);
    expect(onPageSizeChange.mock.calls.length).toBeLessThan(6);
  });

  it("com a janela parada, a conta para em poucos passos, a página não muda sozinha e a 1 vai até a base da janela", () => {
    // sorteio repetível (Park-Miller)
    let semente = 20261224;
    const sorteio = (de: number, ate: number) => de + ((semente = (semente * 48271) % 2147483647) % (ate - de + 1));
    for (let i = 1; i <= 12; i++) {
      const total = sorteio(4, 45);
      const todas = lojas(total).map((l) => l.nome);
      const algumas = (chance: number, de: number, ate: number) => Object.fromEntries(todas.filter(() => sorteio(1, 100) <= chance).map((nome) => [nome, sorteio(de, ate)]));
      const janela = () => ({ altura: sorteio(300, 1500), largura: sorteio(550, 1300) });
      Object.assign(tela, janela(), { barra: [0, 11, 15][sorteio(0, 2)], altas: algumas(sorteio(0, 40), 41, 220), largas: i % 2 ? {} : algumas(12, 600, 1500) });
      window.innerHeight = tela.altura;
      let trocas = 0;
      const { unmount } = render(noPainel({ rows: lojas(total), narrowLayout: "list", onPageSizeChange: () => trocas++ }));
      const assentar = (oQue: string) => {
        const onde = `caso ${i}, ${oQue}`;
        avisarLargura();
        expect(trocas, `${onde}: passos`).toBeLessThan(20);
        const [antes, linhas] = [trocas, nomes()];
        avisarLargura();
        expect(trocas, `${onde}: a conta continua`).toBe(antes);
        expect(nomes(), `${onde}: as linhas mudam`).toEqual(linhas);
        trocas = 0;
        return onde;
      };
      const naPrimeira = (oQue: string) => {
        const onde = assentar(oQue);
        const corpo = document.querySelector<Corpo>("tbody");
        const n = nomes().length;
        expect(nomes(), onde).toEqual(todas.slice(0, n));
        if (!corpo || emFichas(corpo)) {
          expect(n, onde).toBe(Math.min(20, total));
          return;
        }
        const sobra = tela.altura - 100 - daMoldura(corpo) - (n < total ? 36 : 0);
        if (n > 3) expect(sobra, `${onde}: passa da base`).toBeGreaterThanOrEqual(0);
        // a comprida, que a poria em fichas, fica de fora
        if (n < total && i % 2) expect(sobra, `${onde}: sobra lugar`).toBeLessThan(Math.max(doCorpo(corpo) / n, tela.altas[todas[n] ?? ""] ?? 40));
      };
      const outraJanela = () => {
        const { altura, largura } = janela();
        tela.largura = largura;
        mudarJanela(altura);
      };
      naPrimeira("aberta");
      for (let v = 0; v < 2; v++) {
        outraJanela();
        naPrimeira("outra janela");
      }
      const porPagina = nomes().length;
      for (let vistas = porPagina; vistas < total; vistas += porPagina) {
        fireEvent.click(screen.getByLabelText("Próxima página"));
        expect(nomes(), assentar("próxima")).toEqual(todas.slice(vistas, vistas + porPagina));
      }
      const [lugar] = nomes();
      for (let v = 0; v < 2; v++) {
        outraJanela();
        expect(nomes(), assentar("outra janela na última página")).toContain(lugar);
      }
      unmount();
    }
  }, 60_000);

  it("com zoom na aba, conta em px da tela", () => {
    tela.zoom = 0.8;
    render(<DataTable {...props(lojas(100))} />);
    // (800 − 100 − (42 + 36) × 0,8) / 32 = 19,9
    expect(nomes()).toHaveLength(19);
  });
});
