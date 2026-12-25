import { colors, type ColorScheme, type SchemeColors } from "@countify-oficial/tokens";
import { useControllableState } from "@countify-oficial/hooks";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { parseDay } from "./day";
import { defaultMessages, type CountifyMessages } from "./messages";
import { defaultTheme, mergeTheme, type ComponentTheme, type CountifyTheme, type ThemeOverride } from "./theme";

/** "auto" segue o aparelho. */
export type ColorSchemeSetting = ColorScheme | "auto";

export interface CountifyContextValue {
  theme: CountifyTheme;
  /** o modo em uso agora (com "auto", o do aparelho) */
  colorScheme: ColorScheme;
  /** o que foi escolhido: light, dark ou auto */
  colorSchemeSetting: ColorSchemeSetting;
  setColorScheme: (setting: ColorSchemeSetting) => void;
  /** as cores por papel do modo em uso */
  colors: SchemeColors;
  messages: CountifyMessages;
  /** Idioma e região para números e datas (BCP 47). Padrão: pt-BR. */
  locale: string;
  /** O dia de hoje dito pelo app ("2026-12-24"); sem ele, o do relógio do aparelho. Para a data, use currentDay. */
  today?: string | undefined;
}

export interface CountifyProviderProps {
  theme?: ThemeOverride | undefined;
  /** modo controlado; sem ele, o provider guarda o modo (começa em defaultColorScheme) */
  colorScheme?: ColorSchemeSetting | undefined;
  defaultColorScheme?: ColorSchemeSetting | undefined;
  onColorSchemeChange?: ((setting: ColorSchemeSetting) => void) | undefined;
  /** Só na web. auto: a densidade compacta entra nas janelas pequenas de computador; normal: nunca entra. Padrão: auto. */
  density?: "auto" | "normal" | undefined;
  /**
   * Só na web. A tela em que o app foi desenhado, em px do CSS ({ width: 1800, height: 1169 }): em qualquer outro monitor com
   * mouse, tudo sai no mesmo tamanho proporcional, para menos e para mais. Sem ela, nada muda de tamanho. É lida pelos
   * valores: pode ser escrita no JSX.
   */
  referenceScreen?: { width: number; height: number } | undefined;
  /** troca os textos padrão (i18n) */
  messages?: Partial<CountifyMessages> | undefined;
  /** Idioma e região para números e datas (BCP 47). Padrão: pt-BR. */
  locale?: string | undefined;
  /**
   * O dia de hoje, "AAAA-MM-DD", quando o app não confia no relógio do aparelho (a hora do servidor). É o dia, sem hora nem
   * fuso: quem o diz já fez a conta. Marca o "hoje", abre os calendários e nomeia os grupos de aviso; mudou, eles acompanham.
   * Sem ele, ou se não for um dia, vale o do provider de fora e, sem nenhum, o relógio do aparelho.
   */
  today?: string | undefined;
  children?: ReactNode;
}

// sem provider, os componentes ainda funcionam: modo claro, tema e textos padrão
export const CountifyContext = createContext<CountifyContextValue>({
  theme: defaultTheme,
  colorScheme: "light",
  colorSchemeSetting: "auto",
  setColorScheme: () => undefined,
  colors: colors.light,
  messages: defaultMessages,
  locale: "pt-BR",
});

/** O valor do contexto; cada plataforma diz qual é o modo do aparelho. */
export function useProviderValue(props: CountifyProviderProps, systemScheme: ColorScheme): CountifyContextValue {
  const { theme: override, messages: textos, locale = "pt-BR" } = props;
  const [setting, setColorScheme] = useControllableState<ColorSchemeSetting>({
    value: props.colorScheme,
    defaultValue: props.defaultColorScheme ?? "auto",
    onChange: props.onColorSchemeChange,
  });
  const colorScheme = setting === "auto" ? systemScheme : setting;
  const theme = useMemo(() => mergeTheme(defaultTheme, override), [override]);
  const messages = useMemo(() => ({ ...defaultMessages, ...textos }), [textos]);
  const deFora = useContext(CountifyContext).today;
  const today = parseDay(props.today) ? props.today : deFora;
  return useMemo(
    () => ({ theme, colorScheme, colorSchemeSetting: setting, setColorScheme, colors: colors[colorScheme], messages, locale, today }),
    [theme, colorScheme, setting, setColorScheme, messages, locale, today],
  );
}

/** Tema, modo em uso, cores do modo e textos. */
export const useCountifyTheme = (): CountifyContextValue => useContext(CountifyContext);

/** Os textos (i18n) do provider. */
export const useMessages = (): CountifyMessages => useContext(CountifyContext).messages;

/** Os ajustes do tema para um componente (classNames e styles por parte). */
export function useComponentTheme(name: string): ComponentTheme {
  return useContext(CountifyContext).theme.components[name] ?? {};
}

/** Props finais do componente: padrão do componente < defaultProps do tema < props passadas (undefined não conta). */
export function useComponentProps<P extends object>(name: string, defaults: Partial<P>, props: P): P {
  const doTema = useComponentTheme(name).defaultProps as Partial<P> | undefined;
  const passadas = Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined));
  return { ...defaults, ...doTema, ...passadas } as P;
}
