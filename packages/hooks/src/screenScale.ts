// A proporção da tela: tudo no mesmo tamanho proporcional da tela de referência, em qualquer monitor com mouse.
// A conta mora só aqui. Quem liga é o CountifyProvider (`referenceScreen`).
import { createContext, useContext, useLayoutEffect, useSyncExternalStore } from "react";
import { onFontsReady } from "./onFontsReady";

/** A tela em que o app foi desenhado, em px do CSS. */
export interface ReferenceScreen {
  width: number;
  height: number;
}

/** A escala em vigor: 1 sem tela de referência e no toque. */
export const ScreenScale = createContext(1);

/** A escala em vigor, para comparar uma medida da janela com um número do desenho (`largura < 600 * escala`). */
export const useScreenScale = (): number => useContext(ScreenScale);

const COM_MOUSE = "(pointer: fine)";

function medir({ width, height }: ReferenceScreen): number {
  if (!window.matchMedia(COM_MOUSE).matches) return 1;
  // o monitor, e não a janela: pela janela, o zoom da pessoa encolheria a escala junto e não faria efeito
  // (no Firefox o `screen` também encolhe com o zoom: ver specs/features/0003)
  return Math.min(window.screen.width / width, window.screen.height / height) || 1;
}

/** Outro monitor não avisa ninguém: percebe-se pela media query com a medida deste, ou quando a janela muda ou volta ao foco. */
function aoMudarDeTela(avisar: () => void): () => void {
  let soltar = () => {};
  const ouvir = () => {
    const { width, height } = window.screen;
    const listas = [COM_MOUSE, `(device-width: ${width}px) and (device-height: ${height}px)`].map((q) => window.matchMedia(q));
    const mudou = () => {
      soltar();
      ouvir();
      avisar();
    };
    for (const l of listas) l.addEventListener("change", mudou);
    for (const evento of ["resize", "focus"]) window.addEventListener(evento, mudou);
    soltar = () => {
      for (const l of listas) l.removeEventListener("change", mudou);
      for (const evento of ["resize", "focus"]) window.removeEventListener(evento, mudou);
    };
  };
  ouvir();
  return () => soltar();
}

const nunca = () => () => {};

/** A escala deste monitor para a tela de referência; muda quando a janela vai para outro. */
export function useMeasuredScreenScale(reference: ReferenceScreen | undefined): number {
  return useSyncExternalStore(reference ? aoMudarDeTela : nunca, () => (reference ? medir(reference) : 1), () => 1);
}

/** As duas escritas: `(min-width: 768px)`, a do código, e `(width >= 768px)`, a que o build do app grava. */
const CORTE = /\(((?:min|max)-(?:width|height):|(?:width|height)\s*[<>]=?)\s*([\d.]+)px\)/g;

/**
 * Os cortes de tamanho da janela de uma media query, na escala: 768 px do desenho são 341 num monitor em 44%.
 * Só para a tela: no papel valem os cortes de sempre.
 */
export function scaleMediaQuery(query: string, scale: number): string {
  if (scale === 1) return query;
  const partes = query.split(",").map((p) => {
    const parte = p.trim();
    const naTela = parte.replace(CORTE, (_, lado: string, n: string) => {
      // "até 767" é "antes de 768": sem isso, sobraria um vão entre os dois em que nenhum vale
      const ate = lado.startsWith("max") || lado.endsWith("<=");
      return `(${lado} ${ate ? (Number(n) + 1) * scale - 0.01 : Number(n) * scale}px)`;
    });
    return naTela === parte || !parte.startsWith("(") ? parte : `screen and ${naTela}, print and ${parte}`;
  });
  return partes.join(", ");
}

/** O texto original das regras já mudadas. */
const originais = new Map<CSSMediaRule, string>();

function mudarRegras(regras: CSSRuleList, scale: number) {
  for (const regra of regras) {
    if (regra instanceof CSSMediaRule) {
      const original = originais.get(regra) ?? regra.media.mediaText;
      const nova = scaleMediaQuery(original, scale);
      if (nova !== regra.media.mediaText && (nova !== original || originais.has(regra))) {
        originais.set(regra, original);
        regra.media.mediaText = nova;
      }
    }
    if ("cssRules" in regra) mudarRegras(regra.cssRules as CSSRuleList, scale);
  }
}

function mudarFolhas(scale: number) {
  for (const folha of document.styleSheets) {
    let regras: CSSRuleList;
    try {
      regras = folha.cssRules;
    } catch {
      continue; // de outro endereço: o navegador não deixa ler
    }
    mudarRegras(regras, scale);
  }
}

/**
 * A largura natural de um campo na tela de referência, em em. O navegador a arredonda em cada tamanho de letra, de 13% a
 * menos a 8% a mais, e com isso a tabela com campos deixava de caber na moldura. Muda também com o peso: o nome da linha, na
 * primeira coluna, é mais forte. 15 px: a letra do campo `sm`.
 * shortcut: a mesma medida em em para os outros tamanhos, que no Safari saem até 6% mais largos; medir cada um se incomodar.
 */
function medirCampo(peso: "regular" | "medium"): string {
  const campo = document.createElement("input");
  campo.style.cssText = `position: absolute; visibility: hidden; padding: 0; border: 0; font: var(--cf-font-weight-${peso}) 15px var(--cf-font-sans)`;
  document.body.append(campo);
  const em = campo.getBoundingClientRect().width / 15;
  campo.remove();
  return `${em}em`;
}

/** Um ponto da tela em px do CSS, em `--cf-device-px`, quando o zoom o deixa quebrado: o CSS só sabe o das telas de 1, 2 e 3. */
export function useDevicePixel() {
  useLayoutEffect(() => {
    const html = document.documentElement;
    let lista: MediaQueryList | undefined;
    const soltar = () => lista?.removeEventListener("change", medirPonto);
    function medirPonto() {
      soltar();
      const pontos = window.devicePixelRatio;
      lista = window.matchMedia(`(resolution: ${pontos}dppx)`);
      lista.addEventListener("change", medirPonto);
      if ([1, 2, 3].includes(pontos)) html.style.removeProperty("--cf-device-px");
      else html.style.setProperty("--cf-device-px", `${1 / pontos + 0.0001}px`); // o fio a mais: um a menos, e o Safari corta o ponto inteiro
    }
    medirPonto();
    window.addEventListener("resize", medirPonto);
    return () => {
      soltar();
      window.removeEventListener("resize", medirPonto);
      html.style.removeProperty("--cf-device-px");
    };
  }, []);
}

/**
 * Põe a escala no documento: `--cf-scale`, de que todo token em px e a letra da raiz dependem, o fio, a largura
 * natural do campo e os cortes de tamanho das folhas de estilo (uma media query não lê variável), também nas que chegarem depois.
 * Tudo pelo CSSOM, que a CSP não barra. Em escala 1 não toca em nada.
 */
export function useApplyScreenScale(scale: number) {
  useLayoutEffect(() => {
    if (scale === 1) return;
    const html = document.documentElement;
    const mudar = () => mudarFolhas(scale);
    const campo = () => {
      html.style.setProperty("--cf-field-natural-width", medirCampo("regular"));
      html.style.setProperty("--cf-field-natural-width-medium", medirCampo("medium"));
    };
    html.style.setProperty("--cf-scale", String(scale));
    // em pixel inteiro, para o navegador não arredondar por conta dele: Table, RecordList e Paper tiram do recuo a diferença
    html.style.setProperty("--cf-border-thin", `${Math.max(1, Math.round(scale))}px`);
    html.style.setProperty("--cf-field-contain", "inline-size");
    campo();
    mudar();
    const pararDeEsperar = onFontsReady(campo);
    const novas = new MutationObserver((mudancas) => {
      mudar();
      for (const { addedNodes } of mudancas) for (const no of addedNodes) if (no instanceof HTMLLinkElement) no.addEventListener("load", mudar, { once: true });
    });
    novas.observe(document.head, { childList: true, subtree: true });
    return () => {
      novas.disconnect();
      pararDeEsperar();
      for (const nome of ["--cf-scale", "--cf-border-thin", "--cf-field-contain", "--cf-field-natural-width", "--cf-field-natural-width-medium"]) html.style.removeProperty(nome);
      mudarFolhas(1);
    };
  }, [scale]);
}
