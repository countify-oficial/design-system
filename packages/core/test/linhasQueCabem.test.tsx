import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DataTable, type DataTableProps } from "../src";

interface Loja {
  id: string;
  nome: string;
}
const lojas = (n: number, prefixo = "Loja") => Array.from({ length: n }, (_, i) => ({ id: `${prefixo}${String(i + 1)}`, nome: `${prefixo} ${String(i + 1)}` }));
const nomes = () => screen.queryAllByRole("rowheader").map((c) => c.textContent);

/** O que o navegador desenharia: a tabela começa a 100 da janela; cabeçalho de 40, bordas 2, páginas 36; as linhas, 40 ou a de `altas`. */
const tela = { altura: 800, zoom: 1, escondida: false, altas: {} as Record<string, number> };
const janelaDeVerdade = window.innerHeight;
let avisarLargura: (() => void) | undefined;

function mudarJanela(altura: number) {
  tela.altura = altura;
  window.innerHeight = altura;
  fireEvent(window, new Event("resize"));
}

beforeEach(() => {
  Object.assign(tela, { altura: 800, zoom: 1, escondida: false, altas: {} });
  window.innerHeight = 800;
  const daLinha = (r: HTMLTableRowElement) => tela.altas[r.cells[0]?.textContent ?? ""] ?? 40;
  const doCorpo = (t: HTMLTableSectionElement) => [...t.rows].reduce((s, r) => s + daLinha(r), 0);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    let height = 0;
    let top = 0;
    const corpo = this.querySelector<HTMLTableSectionElement>(":scope > table > tbody");
    if (this.tagName === "TBODY") height = doCorpo(this as HTMLTableSectionElement);
    else if (this.tagName === "TR") height = daLinha(this as HTMLTableRowElement);
    else if (this.tagName === "THEAD") height = 40;
    else if (this.hasAttribute("data-pages")) height = 36;
    else if (corpo) [top, height] = [100 / tela.zoom, 42 + doCorpo(corpo)];
    return (tela.escondida ? { top: 0, height: 0 } : { top: top * tela.zoom, height: height * tela.zoom }) as DOMRect;
  });
  Object.defineProperty(Element.prototype, "currentCSSZoom", { configurable: true, get: () => tela.zoom });
  vi.stubGlobal("ResizeObserver", class {
    constructor(fn: () => void) {
      avisarLargura = fn;
    }
    observe() {}
    disconnect() {}
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "currentCSSZoom");
  window.innerHeight = janelaDeVerdade;
});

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
    act(() => avisarLargura?.());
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

  it("escondida (outra aba da tela), fica com o padrão e mede quando aparece", () => {
    tela.escondida = true;
    const onPageSizeChange = vi.fn();
    render(<DataTable {...props(lojas(100))} onPageSizeChange={onPageSizeChange} />);
    expect(nomes()).toHaveLength(20);
    tela.escondida = false;
    act(() => avisarLargura?.());
    expect(nomes()).toHaveLength(15);
    tela.escondida = true;
    act(() => avisarLargura?.());
    expect(onPageSizeChange.mock.calls).toEqual([[20], [15]]);
  });

  it("com zoom na aba, conta em px da tela", () => {
    tela.zoom = 0.8;
    render(<DataTable {...props(lojas(100))} />);
    // (800 − 100 − (42 + 36) × 0,8) / 32 = 19,9
    expect(nomes()).toHaveLength(19);
  });
});
