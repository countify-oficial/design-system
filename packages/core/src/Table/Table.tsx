import { useComponentProps } from "@countify-oficial/provider";
import type { Spacing } from "@countify-oficial/tokens";
import { useCallback, useState, type ComponentPropsWithRef, type CSSProperties, type MouseEvent, type Ref } from "react";
import { Icon } from "../Icon/Icon";
import { spacingVar, useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import classes from "./Table.module.css";

export interface TableProps extends StylesApiProps, Omit<ComponentPropsWithRef<"table">, "className" | "style"> {
  /** Cabeçalho fica no topo ao rolar (dentro de Table.ScrollContainer com maxHeight). */
  stickyHeader?: boolean | undefined;
  /** Primeira coluna fica à esquerda ao rolar para o lado. */
  stickyFirstColumn?: boolean | undefined;
  /** Véu na linha sob o mouse. */
  highlightOnHover?: boolean | undefined;
  /** Linhas alternadas. */
  striped?: boolean | undefined;
  /** Espaço acima e abaixo do conteúdo de cada célula (padrão 3 = 12). Com 2, cabem mais linhas na mesma altura. Manda mais que `density`. */
  verticalSpacing?: Spacing | undefined;
  /** Altura das linhas: condensed (recuo de cima e de baixo 8), normal (12) ou spacious (16). Muda só o recuo vertical. Padrão: normal. */
  density?: TableDensity | undefined;
}

export type TableDensity = "condensed" | "normal" | "spacious";

// o recuo vertical de cada densidade, nos espaços do tema; normal fica com o do CSS
const densitySpacing: Record<TableDensity, Spacing | undefined> = { condensed: 2, normal: undefined, spacious: 4 };

type Parte<T extends keyof React.JSX.IntrinsicElements> = StylesApiProps & Omit<ComponentPropsWithRef<T>, "className" | "style">;

function parte<T extends "thead" | "tbody" | "tfoot" | "tr" | "caption">(nome: string, tag: T, classe: string) {
  function ParteDaTabela(props: Parte<T>) {
    const { className, style, classNames, styles, ...rest } = useComponentProps(nome, {}, props);
    const getStyles = useStyles(nome, { root: classes[classe] ?? "" }, { className, style, classNames, styles });
    const Tag = tag as React.ElementType;
    return <Tag {...rest} {...getStyles("root")} />;
  }
  ParteDaTabela.displayName = nome;
  return ParteDaTabela;
}

export const TableThead = parte("TableThead", "thead", "thead");
export const TableTbody = parte("TableTbody", "tbody", "tbody");
export const TableTfoot = parte("TableTfoot", "tfoot", "tfoot");
export const TableTr = parte("TableTr", "tr", "tr");
export const TableCaption = parte("TableCaption", "caption", "caption");

export interface TableTdProps extends StylesApiProps, Omit<ComponentPropsWithRef<"td">, "className" | "style"> {
  /** Número: alinhado à direita. */
  numeric?: boolean | undefined;
}

/** Célula. */
export function TableTd(props: TableTdProps) {
  const { numeric, className, style, classNames, styles, ...rest } = useComponentProps("TableTd", {}, props);
  const getStyles = useStyles("TableTd", { root: classes["td"] ?? "" }, { className, style, classNames, styles });
  return <td {...rest} data-numeric={numeric || undefined} {...getStyles("root")} />;
}

export interface TableThProps extends StylesApiProps<"root" | "sort">, Omit<ComponentPropsWithRef<"th">, "className" | "style"> {
  numeric?: boolean | undefined;
  /** Ordenação desta coluna: o cabeçalho vira botão e ganha aria-sort. */
  sort?: "ascending" | "descending" | "none" | undefined;
  /** Clique no cabeçalho ordenável. */
  onSort?: ((e: MouseEvent<HTMLButtonElement>) => void) | undefined;
}

/** Cabeçalho de coluna (ou de linha, dentro do Tbody). Com sort, ordena ao clicar. */
export function TableTh(props: TableThProps) {
  const { numeric, sort, onSort, children, className, style, classNames, styles, ...rest } = useComponentProps("TableTh", {}, props);
  const getStyles = useStyles("TableTh", { root: classes["th"] ?? "", sort: classes["sort"] ?? "" }, { className, style, classNames, styles });
  return (
    <th {...(sort ? { "aria-sort": sort } : {})} {...rest} data-numeric={numeric || undefined} {...getStyles("root")}>
      {sort ? (
        <UnstyledButton onClick={onSort} {...getStyles("sort")}>
          {children}
          {sort !== "none" && <Icon name={sort === "ascending" ? "arrow-up" : "arrow-down"} size="xs" />}
        </UnstyledButton>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableScrollContainerProps extends StylesApiProps, Omit<ComponentPropsWithRef<"div">, "className" | "style"> {
  /** Altura máxima (para o cabeçalho fixo). */
  maxHeight?: CSSProperties["maxHeight"];
}

/**
 * Se a barra de rolagem de lado fica sobre o conteúdo (a do Mac e a dos celulares não ocupa espaço) e está à vista: ela
 * cobriria a última linha, e a moldura reserva uma faixa só para ela (dono, 14/12/2026). A barra que ocupa espaço
 * (Windows) já tem a dela.
 */
function gravarRef<T>(ref: Ref<T> | undefined, el: T | null) {
  if (typeof ref === "function") ref(el);
  else if (ref) ref.current = el;
}

function useBarraSobreposta(refDeFora: Ref<HTMLDivElement> | undefined) {
  const [sobreposta, setSobreposta] = useState(false);
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      gravarRef(refDeFora, el);
      if (!el || typeof ResizeObserver === "undefined") return;
      const medir = () => {
        const s = getComputedStyle(el);
        // a altura da barra: o que falta do conteúdo visível, tirando as bordas (o recuo conta dos dois lados)
        const barra = el.offsetHeight - el.clientHeight - parseFloat(s.borderTopWidth || "0") - parseFloat(s.borderBottomWidth || "0");
        setSobreposta(el.scrollWidth > el.clientWidth && barra < 1);
      };
      const observador = new ResizeObserver(medir);
      const observarFilhos = () => {
        for (const filho of Array.from(el.children)) observador.observe(filho);
        medir();
      };
      observador.observe(el);
      observarFilhos();
      // o esqueleto dá lugar à tabela: o filho novo também se mede
      const filhos = typeof MutationObserver === "undefined" ? null : new MutationObserver(observarFilhos);
      filhos?.observe(el, { childList: true });
      return () => {
        observador.disconnect();
        filhos?.disconnect();
        gravarRef(refDeFora, null);
      };
    },
    [refDeFora],
  );
  return { ref, sobreposta };
}

/** Moldura da tabela: cartão com anel, rola para os lados (e para baixo, com maxHeight). */
export function TableScrollContainer(props: TableScrollContainerProps) {
  const { maxHeight, className, style, classNames, styles, ref: refDeFora, ...rest } = useComponentProps("TableScrollContainer", {}, props);
  const getStyles = useStyles("TableScrollContainer", { root: classes["scroll"] ?? "" }, { className, style, classNames, styles });
  const { ref, sobreposta } = useBarraSobreposta(refDeFora);
  const estilo = getStyles("root", { "--table-max-height": typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight });
  // área que rola precisa entrar no Tab (WCAG 2.1.1; regra scrollable-region-focusable do axe)
  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
  return <div tabIndex={0} ref={ref} data-max-height={maxHeight !== undefined || undefined} data-overlay-scrollbar={sobreposta || undefined} {...rest} {...estilo} />;
}

function TableRoot(props: TableProps) {
  const { stickyHeader, stickyFirstColumn, highlightOnHover, striped, verticalSpacing, density = "normal", className, style, classNames, styles, ...rest } = useComponentProps(
    "Table",
    {},
    props,
  );
  const getStyles = useStyles("Table", classes, { className, style, classNames, styles });
  return (
    <table
      {...rest}
      data-sticky-header={stickyHeader || undefined}
      data-sticky-first-column={stickyFirstColumn || undefined}
      data-highlight-on-hover={highlightOnHover || undefined}
      data-striped={striped || undefined}
      data-density={density}
      {...getStyles("root", { "--table-vertical-spacing": spacingVar(verticalSpacing ?? densitySpacing[density]) })}
    />
  );
}

/** Tabela do computador (no celular, a identidade usa lista). Partes: Table.Thead, Tbody, Tr, Th, Td, Caption, ScrollContainer. */
export const Table = Object.assign(TableRoot, {
  Thead: TableThead,
  Tbody: TableTbody,
  Tfoot: TableTfoot,
  Tr: TableTr,
  Th: TableTh,
  Td: TableTd,
  Caption: TableCaption,
  ScrollContainer: TableScrollContainer,
});
