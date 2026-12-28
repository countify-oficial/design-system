import { ScreenScale, useApplyScreenScale, useDevicePixel, useMeasuredScreenScale, useMediaQuery, useScreenScale } from "@countify-oficial/hooks";
import { useEffect } from "react";
import { CountifyContext, useProviderValue, type CountifyProviderProps } from "./context";

/** Antes dos filhos na árvore: o efeito dele vem primeiro, e eles já se medem na escala certa. */
function AplicaEscala({ escala }: { escala: number }) {
  useApplyScreenScale(escala);
  useDevicePixel();
  return null;
}

/**
 * Web e Electron. Com light ou dark, grava data-cf-color-scheme no <html> (as variáveis --cf-* do
 * @countify-oficial/tokens/tokens.css seguem); com auto, tira o atributo e o CSS segue o sistema. density="normal" grava data-cf-density.
 * Com referenceScreen, grava --cf-scale (a proporção da tela).
 */
export function CountifyProvider(props: CountifyProviderProps) {
  const escuro = useMediaQuery("(prefers-color-scheme: dark)");
  const value = useProviderValue(props, escuro ? "dark" : "light");
  const setting = value.colorSchemeSetting;
  useEffect(() => {
    const html = document.documentElement;
    if (setting === "auto") html.removeAttribute("data-cf-color-scheme");
    else html.setAttribute("data-cf-color-scheme", setting);
    return () => html.removeAttribute("data-cf-color-scheme");
  }, [setting]);
  const { density } = props;
  useEffect(() => {
    if (density !== "normal") return;
    const html = document.documentElement;
    html.setAttribute("data-cf-density", "normal");
    return () => html.removeAttribute("data-cf-density");
  }, [density]);
  const medida = useMeasuredScreenScale(props.referenceScreen);
  const deFora = useScreenScale();
  // um provider dentro de outro, sem tela de referência, segue a escala do de fora, que é a do documento
  const escala = props.referenceScreen ? medida : deFora;
  return (
    <ScreenScale value={escala}>
      {props.referenceScreen && <AplicaEscala escala={escala} />}
      <CountifyContext value={value}>{props.children}</CountifyContext>
    </ScreenScale>
  );
}
