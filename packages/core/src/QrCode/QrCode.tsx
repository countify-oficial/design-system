import { useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import type { ComponentPropsWithRef } from "react";
import { sizeValue, useStyles, type StylesApiProps } from "../styles";
import classes from "./QrCode.module.css";

export interface QrCodeProps extends StylesApiProps<"root" | "image">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children"> {
  /** A imagem do QR em preto e branco (PNG ou SVG, data: ou URL), como o servidor manda. */
  src: string;
  /** O que o QR é, para o leitor de tela. */
  alt: string;
  /** Lado, em px. Padrão: 200. */
  size?: number | undefined;
  /**
   * Fundo branco por trás, nos dois modos. Padrão: true. Com false, no modo escuro o QR fica claro sobre o cartão,
   * que nem todo aplicativo lê: ofereça o de fundo branco a quem não conseguir.
   */
  withBackground?: boolean | undefined;
}

/** QR code na cor do texto, com os cantos do cartão. */
export function QrCode(props: QrCodeProps) {
  const { src, alt, size = 200, withBackground = true, className, style, classNames, styles, ...rest } = useComponentProps("QrCode", {}, props);
  const getStyles = useStyles("QrCode", classes, { className, style, classNames, styles });
  const escuro = useCountifyTheme().colorScheme === "dark";
  const semFundo = !withBackground && escuro;
  return (
    // com fundo, o modo claro: preto sobre branco
    <div data-dark={semFundo || undefined} data-cf-color-scheme={semFundo ? undefined : "light"} {...rest} {...getStyles("root")}>
      <img src={src} alt={alt} width={size} height={size} {...getStyles("image", { "--qr-size": sizeValue(size) })} />
    </div>
  );
}
