import { fileKind, fileKindColors, useComponentProps } from "@countify-oficial/provider";
import type { ComponentPropsWithRef } from "react";
import { colorVar, useStyles, type StylesApiProps } from "../styles";
import classes from "./FileIcon.module.css";

export interface FileIconProps extends StylesApiProps, Omit<ComponentPropsWithRef<"span">, "className" | "style" | "children"> {
  /** O nome do arquivo ("NFe-48392.xml") ou só a extensão, com o ponto (".xml"). O tipo e a cor saem da extensão. */
  name?: string | undefined;
  /** O tipo MIME ("application/pdf"): vale quando o nome não tem uma extensão conhecida. */
  type?: string | undefined;
  /** sm 32 (só a cor e a forma, sem a extensão escrita), md 40, lg 48 de altura. Padrão: md. */
  size?: "sm" | "md" | "lg" | undefined;
  /** Nome para o leitor de tela ("Arquivo PDF"). Sem ele, o ícone é decorativo (aria-hidden): o nome do arquivo já diz o tipo. */
  label?: string | undefined;
}

/**
 * Ícone do tipo de arquivo: a folha com a extensão em letras pequenas, na cor do tipo (XML accent, PDF down, planilha up,
 * imagem warn, documento, compactado e outros em texto 2). Usado no Attachment e em listas de documentos.
 */
export function FileIcon(props: FileIconProps) {
  const { name, type, size = "md", label, className, style, classNames, styles, ...rest } = useComponentProps("FileIcon", {}, props);
  const getStyles = useStyles("FileIcon", classes, { className, style, classNames, styles });
  const { kind, extension } = fileKind(name, type);
  return (
    <span
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      data-size={size}
      data-kind={kind}
      {...rest}
      {...getStyles("root", { "--file-icon-c": colorVar(fileKindColors[kind]) })}
    >
      {/* cabem 4 letras (XLSX, JPEG); no sm a letra ficaria miúda demais para ler */}
      {size !== "sm" && extension.slice(0, 4)}
    </span>
  );
}
