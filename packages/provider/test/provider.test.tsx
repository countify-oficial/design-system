import { useScreenScale } from "@countify-oficial/hooks";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { CountifyProvider, createTheme, useComponentProps, useCountifyTheme, useMessages, type CountifyProviderProps } from "../src/index";

function sistemaEscuro(escuro: boolean) {
  vi.stubGlobal("matchMedia", (q: string) => ({ media: q, matches: escuro, addEventListener: () => undefined, removeEventListener: () => undefined }));
}
const comProvider = (props: Omit<CountifyProviderProps, "children"> = {}) => ({ children }: { children: ReactNode }) => (
  <CountifyProvider {...props}>{children}</CountifyProvider>
);
const html = () => document.documentElement.getAttribute("data-cf-color-scheme");

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("CountifyProvider (web)", () => {
  it("auto segue o sistema e não grava atributo", () => {
    sistemaEscuro(true);
    const { result } = renderHook(() => useCountifyTheme(), { wrapper: comProvider() });
    expect(result.current.colorScheme).toBe("dark");
    expect(result.current.colors.bg).toBe("#070B13");
    expect(html()).toBeNull();
  });

  it("modo forçado grava no <html> e sai ao desmontar", () => {
    sistemaEscuro(true);
    const { result, unmount } = renderHook(() => useCountifyTheme(), { wrapper: comProvider({ defaultColorScheme: "light" }) });
    expect(result.current.colorScheme).toBe("light");
    expect(html()).toBe("light");
    unmount();
    expect(html()).toBeNull();
  });

  it("density normal grava no <html> e sai ao desmontar; auto não grava", () => {
    sistemaEscuro(false);
    const densidade = () => document.documentElement.getAttribute("data-cf-density");
    const { unmount } = renderHook(() => useCountifyTheme(), { wrapper: comProvider({ density: "normal" }) });
    expect(densidade()).toBe("normal");
    unmount();
    renderHook(() => useCountifyTheme(), { wrapper: comProvider() });
    expect(densidade()).toBeNull();
  });

  it("today: o de dentro, senão o de fora; o que não é um dia não conta", () => {
    sistemaEscuro(false);
    const hojeCom = (fora?: string, dentro?: string) =>
      renderHook(() => useCountifyTheme().today, {
        wrapper: ({ children }: { children: ReactNode }) => (
          <CountifyProvider today={fora}>
            <CountifyProvider today={dentro}>{children}</CountifyProvider>
          </CountifyProvider>
        ),
      }).result.current;
    expect(hojeCom()).toBeUndefined();
    expect(hojeCom("2026-12-24")).toBe("2026-12-24");
    expect(hojeCom("2026-12-24", "2026-12-23")).toBe("2026-12-23");
    expect(hojeCom("2026-12-24", "2026-13-01")).toBe("2026-12-24");
  });

  describe("referenceScreen", () => {
    const monitor = (width: number, height: number) => vi.stubGlobal("screen", { width, height });
    const comMouse = (mouse: boolean) =>
      vi.stubGlobal("matchMedia", (q: string) => ({ media: q, matches: mouse && q === "(pointer: fine)", addEventListener: () => undefined, removeEventListener: () => undefined }));
    const mac = { width: 1800, height: 1169 };
    const gravada = () => document.documentElement.style.getPropertyValue("--cf-scale");
    const escalaCom = (props: Omit<CountifyProviderProps, "children">) => renderHook(() => useScreenScale(), { wrapper: comProvider(props) });

    it("a escala é a menor das duas proporções do monitor, vai ao <html> e sai ao desmontar", () => {
      comMouse(true);
      monitor(800, 600);
      const { result, unmount } = escalaCom({ referenceScreen: mac });
      expect(result.current).toBeCloseTo(800 / 1800);
      expect(Number(gravada())).toBeCloseTo(800 / 1800);
      // a largura natural do campo, que o navegador arredonda em cada letra, vai junto (no jsdom, 0)
      const estilo = document.documentElement.style;
      expect([estilo.getPropertyValue("--cf-field-contain"), estilo.getPropertyValue("--cf-field-natural-width")]).toEqual(["inline-size", "0em"]);
      expect(estilo.getPropertyValue("--cf-border-thin")).toBe("1px");
      expect(document.querySelector("body > input")).toBeNull();
      unmount();
      expect(document.documentElement.style.cssText).toBe("");
    });

    it("com o zoom que quebra o ponto da tela, grava o tamanho dele; em 1, 2 e 3, o CSS já sabe", () => {
      comMouse(true);
      monitor(1800, 1169);
      const ponto = () => Number.parseFloat(document.documentElement.style.getPropertyValue("--cf-device-px"));
      vi.stubGlobal("devicePixelRatio", 2.2);
      const { unmount } = escalaCom({ referenceScreen: mac });
      expect(ponto()).toBeCloseTo(1 / 2.2, 3);
      vi.stubGlobal("devicePixelRatio", 2);
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(ponto()).toBeNaN();
      vi.stubGlobal("devicePixelRatio", 1.8);
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(ponto()).toBeCloseTo(1 / 1.8, 3);
      unmount();
      expect(document.documentElement.style.cssText).toBe("");
    });

    it("mede o campo de novo quando a letra de verdade chega", async () => {
      comMouse(true);
      monitor(800, 600);
      const estilo = document.documentElement.style;
      estilo.cssText = "--cf-font-sans: Roboto; --cf-font-weight-regular: 400; --cf-font-weight-medium: 500; --cf-font-weight-bold: 700";
      const largura = vi.spyOn(HTMLInputElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 186 } as DOMRect);
      let chegou = () => {};
      const letra = new Promise<void>((ok) => (chegou = ok));
      const load = vi.fn((_: string) => letra);
      Object.defineProperty(document, "fonts", { configurable: true, value: { load } });
      onTestFinished(() => {
        Reflect.deleteProperty(document, "fonts");
        largura.mockRestore();
        estilo.cssText = "";
      });
      escalaCom({ referenceScreen: mac });
      expect(load.mock.calls).toEqual([["400 15px Roboto"], ["500 15px Roboto"], ["700 15px Roboto"]]);
      expect(estilo.getPropertyValue("--cf-field-natural-width")).toBe("12.4em");
      largura.mockReturnValue({ width: 150 } as DOMRect);
      chegou();
      await waitFor(() => expect(estilo.getPropertyValue("--cf-field-natural-width-medium")).toBe("10em"));
    });

    it("a janela foi para outro monitor: recalcula", () => {
      comMouse(true);
      monitor(1366, 768);
      const { result } = escalaCom({ referenceScreen: mac });
      expect(result.current).toBeCloseTo(768 / 1169);
      monitor(3840, 2160);
      fireEvent(window, new Event("focus"));
      expect(result.current).toBeCloseTo(2160 / 1169);
      expect(Number(gravada())).toBeCloseTo(2160 / 1169);
      expect(document.documentElement.style.getPropertyValue("--cf-border-thin")).toBe("2px");
    });

    it("no toque, na tela de referência e sem ela: 1, e nada no <html>", () => {
      comMouse(false);
      monitor(800, 600);
      expect(escalaCom({ referenceScreen: mac }).result.current).toBe(1);
      comMouse(true);
      expect(escalaCom({}).result.current).toBe(1);
      monitor(1800, 1169);
      expect(escalaCom({ referenceScreen: mac }).result.current).toBe(1);
      expect(gravada()).toBe("");
    });

    it("um provider dentro de outro segue a escala do de fora", () => {
      comMouse(true);
      monitor(900, 1169);
      const { result, unmount } = renderHook(() => useScreenScale(), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <CountifyProvider referenceScreen={mac}>
            <CountifyProvider>{children}</CountifyProvider>
          </CountifyProvider>
        ),
      });
      expect(result.current).toBe(0.5);
      expect(gravada()).toBe("0.5");
      unmount();
    });

    it("as regras de @media do CSS seguem a escala, também as da folha que chega depois, e voltam ao desmontar", async () => {
      comMouse(true);
      monitor(900, 1169);
      const folha = (corte: string) => {
        const style = Object.assign(document.createElement("style"), { textContent: `@media ${corte} { p { color: red } }` });
        document.head.append(style);
        return () => (style.sheet?.cssRules[0] as CSSMediaRule).media.mediaText;
      };
      const antes = folha("(min-width: 768px)");
      const { unmount } = escalaCom({ referenceScreen: mac });
      expect(antes()).toBe("screen and (min-width: 384px), print and (min-width: 768px)");
      const depois = folha("(max-width: 599px)");
      await act(async () => Promise.resolve());
      expect(depois()).toBe("screen and (max-width: 299.99px), print and (max-width: 599px)");
      unmount();
      expect([antes(), depois()]).toEqual(["(min-width: 768px)", "(max-width: 599px)"]);
    });
  });

  it("não controlado: setColorScheme troca o modo e avisa", () => {
    sistemaEscuro(false);
    const onColorSchemeChange = vi.fn();
    const { result } = renderHook(() => useCountifyTheme(), { wrapper: comProvider({ onColorSchemeChange }) });
    act(() => result.current.setColorScheme("dark"));
    expect(result.current.colorScheme).toBe("dark");
    expect(html()).toBe("dark");
    expect(onColorSchemeChange).toHaveBeenCalledWith("dark");
  });

  it("controlado: o modo é o da prop", () => {
    sistemaEscuro(false);
    const { result } = renderHook(() => useCountifyTheme(), { wrapper: comProvider({ colorScheme: "dark", onColorSchemeChange: () => undefined }) });
    act(() => result.current.setColorScheme("light"));
    expect(result.current.colorScheme).toBe("dark");
  });

  it("props: padrão do componente < tema < passadas; undefined não apaga", () => {
    sistemaEscuro(false);
    const theme = createTheme({ components: { Button: { defaultProps: { variant: "secondary", size: "sm" } } } });
    type P = { variant?: string | undefined; size?: string | undefined; radius?: string | undefined };
    const { result } = renderHook(() => useComponentProps<P>("Button", { variant: "primary", radius: "sm" }, { size: "lg", radius: undefined }), {
      wrapper: comProvider({ theme }),
    });
    expect(result.current).toEqual({ variant: "secondary", size: "lg", radius: "sm" });
  });

  it("textos: pt-BR por padrão; o app troca só o que passar", () => {
    sistemaEscuro(false);
    function Rotulo() {
      const m = useMessages();
      return <span>{`${m.close} · ${m.loading}`}</span>;
    }
    render(<CountifyProvider messages={{ close: "Close" }}><Rotulo /></CountifyProvider>);
    expect(screen.getByText("Close · Carregando")).toBeTruthy();
  });

  it("textos da DataTable: caixa da linha, contagem no singular e no plural, vazio", async () => {
    const { defaultMessages: m } = await import("../src/index");
    expect([m.selectRow("Lume Jardins"), m.selectedCount(1), m.selectedCount(3), m.selectPageRows, m.emptyTable]).toEqual([
      "Selecionar Lume Jardins", "1 selecionada", "3 selecionadas", "Selecionar todas desta página", "Nada para mostrar",
    ]);
  });

  it("textos do SearchInput: nome do campo e botão de limpar", async () => {
    const { defaultMessages: m } = await import("../src/index");
    expect([m.search, m.clearSearch]).toEqual(["Buscar", "Limpar busca"]);
  });

  it("sem provider: claro, tema e textos padrão", () => {
    const { result } = renderHook(() => useCountifyTheme());
    expect(result.current.colorScheme).toBe("light");
    expect(result.current.messages.close).toBe("Fechar");
    expect(result.current.messages.dismiss).toBe("Dispensar");
  });

  it("textos do DataGrid: singular e plural", () => {
    const { result } = renderHook(() => useMessages());
    const m = result.current;
    expect([m.cellsCopied(1), m.cellsCopied(3), m.cellsPasted(1), m.cellsPasted(12), m.cellsRejected(1), m.cellsRejected(2)]).toEqual([
      "1 célula copiada", "3 células copiadas", "1 célula colada", "12 células coladas", "1 valor recusado", "2 valores recusados",
    ]);
    expect([m.invalidNumber, m.undone, m.redone]).toEqual(["Digite um número", "Edição desfeita", "Edição refeita"]);
  });
});

describe("formatNumber", () => {
  it("formata no idioma, com casas e opções do Intl", async () => {
    const { formatNumber } = await import("../src/index");
    expect(formatNumber(1284.5)).toBe("1.284,5");
    expect(formatNumber(21.4, { decimalScale: 2, fixedDecimalScale: true })).toBe("21,40");
    expect(formatNumber(1284.5, { locale: "en-US" })).toBe("1,284.5");
  });
});

describe("parseNumber e applyMask", () => {
  it("lê números no idioma", async () => {
    const { parseNumber } = await import("../src/index");
    expect([parseNumber("1.284,5"), parseNumber("-21,40"), parseNumber(""), parseNumber("abc"), parseNumber("1,284.5", "en-US")]).toEqual([1284.5, -21.4, undefined, undefined, 1284.5]);
  });

  it("aplica máscara de telefone, CPF e CEP; ignora o que não cabe", async () => {
    const { applyMask } = await import("../src/index");
    expect(applyMask("85999990000", "(99) 99999-9999")).toEqual({ masked: "(85) 99999-0000", raw: "85999990000" });
    expect(applyMask("123.456.789-0", "999.999.999-99")).toEqual({ masked: "123.456.789-0", raw: "1234567890" });
    expect(applyMask("60a1", "99999-999")).toEqual({ masked: "601", raw: "601" });
    expect(applyMask("abc12", "aaa-99")).toEqual({ masked: "abc-12", raw: "abc12" });
  });
});

describe("cores (parseColor e formatColor)", () => {
  it("lê hex, rgb e hsl e escreve de volta", async () => {
    const { formatColor, parseColor } = await import("../src/index");
    const azul = parseColor("#225BA5");
    expect(azul && formatColor(azul)).toBe("#225ba5");
    expect(formatColor(parseColor("#fff") ?? { h: 0, s: 0, v: 0, a: 0 }, "rgb")).toBe("rgb(255, 255, 255)");
    expect(formatColor(parseColor("rgba(34, 91, 165, 0.5)") ?? { h: 0, s: 0, v: 0, a: 0 }, "hexa")).toBe("#225ba580");
    expect(formatColor(parseColor("hsl(0, 100%, 50%)") ?? { h: 0, s: 0, v: 0, a: 0 }, "hex")).toBe("#ff0000");
    expect(formatColor(parseColor("#ff0000") ?? { h: 0, s: 0, v: 0, a: 0 }, "hsla")).toBe("hsla(0, 100%, 50%, 1)");
    expect([parseColor("azul"), parseColor("#12"), parseColor("rgb(1, 2)")]).toEqual([undefined, undefined, undefined]);
  });
});

describe("dados das opções (Combobox)", () => {
  it("grupos, busca sem acento e limite", async () => {
    const { filterCombobox, parseComboboxData } = await import("../src/index");
    const g = parseComboboxData(["São Paulo", { group: "Ceará", items: ["Fortaleza", { value: "sob", label: "Sobral" }] }]);
    expect(g.map((x) => x.group)).toEqual([null, "Ceará"]);
    expect(filterCombobox(g, "SAO").flatMap((x) => x.items.map((i) => i.value))).toEqual(["São Paulo"]);
    expect(filterCombobox(g, "", 2).flatMap((x) => x.items)).toHaveLength(2);
  });

  it("a busca também procura na descrição", async () => {
    const { filterCombobox, parseComboboxData } = await import("../src/index");
    const g = parseComboboxData([{ value: "5405", label: "5.405", description: "Venda com substituição tributária" }, { value: "5102", label: "5.102", description: "Venda de mercadoria" }]);
    expect(filterCombobox(g, "substituicao").flatMap((x) => x.items.map((i) => i.value))).toEqual(["5405"]);
  });
});

describe("ajudantes da web e do celular", () => {
  it("limitNumber prende entre min e max e arredonda como o campo mostra", async () => {
    const { formatNumber, limitNumber } = await import("../src/index");
    expect([limitNumber(10.555, { decimalScale: 2 }), limitNumber(-10.555, { decimalScale: 2 }), limitNumber(150, { max: 100 }), limitNumber(1.25)]).toEqual([10.56, -10.56, 100, 1.25]);
    expect(formatNumber(10.555, { decimalScale: 2 })).toBe("10,56");
  });

  it("hasContent: true só marca; telefone, iniciais, JSON e selecionar todos", async () => {
    const { hasContent, initials, isValidJson, phoneMask, selectAllState } = await import("../src/index");
    expect([hasContent(true), hasContent(""), hasContent(null), hasContent(0), hasContent("Erro")]).toEqual([false, false, false, true, true]);
    expect([phoneMask("8533330000"), phoneMask("85999990000")]).toEqual(["(99) 9999-99999", "(99) 99999-9999"]);
    expect([initials("Ana Souza"), initials(" lume ")]).toEqual(["AS", "LU"]);
    expect([isValidJson(""), isValidJson('{"a":1}'), isValidJson("{a}")]).toEqual([true, true, false]);
    expect([selectAllState(["a", "b"], []), selectAllState(["a", "b"], ["a"]), selectAllState(["a", "b"], ["b", "a"])]).toEqual(["none", "some", "all"]);
  });
});
