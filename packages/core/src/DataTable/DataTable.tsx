import { onFontsReady, useControllableState, useScreenScale } from "@countify-oficial/hooks";
import { formatNumber, hasContent, useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import type { Spacing } from "@countify-oficial/tokens";
import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentPropsWithRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { ActionBar } from "../ActionBar/ActionBar";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { Button } from "../Button/Button";
import { CheckboxItem as Checkbox } from "../Checkbox/Checkbox";
import { EmptyState } from "../EmptyState/EmptyState";
import { Icon } from "../Icon/Icon";
import { Pagination } from "../Pagination/Pagination";
import { Select } from "../Select/Select";
import { Skeleton } from "../Skeleton/Skeleton";
import { sizeValue, useStyles, type StylesApiProps } from "../styles";
import { Table, type TableDensity } from "../Table/Table";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import classes from "./DataTable.module.css";
import { useFocoDaBarra } from "./focoDaBarra";
import { barrasEmVolta, POR_PAGINA, useLinhasQueCabem } from "./linhasQueCabem";

export interface DataTableColumn<T> {
  /** Identifica a coluna (ordenação, chave do React). Sem `render`, a célula mostra `row[key]`. */
  key: string;
  /** Título no cabeçalho. */
  title: ReactNode;
  /** Coluna de número: cabeçalho e célula à direita, algarismos de largura igual (tabular-nums); sem `render`, o número sai no formato do idioma (1.102). */
  numeric?: boolean | undefined;
  /** Largura da coluna (número em px ou valor CSS). */
  width?: CSSProperties["width"];
  /** O texto da célula quebra em linhas em vez de alargar a tabela (um motivo, uma observação). Com `width`, ela é a largura mínima. */
  wrap?: boolean | undefined;
  /** Conteúdo da célula. Padrão: `row[key]`; vazio (null, undefined ou "") fica em branco (Primer: sem traço). */
  render?: ((row: T) => ReactNode) | undefined;
  /** Célula da linha de total, no pé da tabela (na primeira coluna, o nome: "Total"). O app soma; a linha aparece quando alguma coluna tem total. */
  total?: ReactNode;
  /** O cabeçalho ordena ao clicar: texto começa crescente (A a Z); coluna `numeric`, decrescente (do maior); o clique seguinte inverte. */
  sortable?: boolean | undefined;
  /**
   * Comparação crescente própria (negativo: `a` antes de `b`). Padrão: `row[key]`, números e datas pelo valor, texto
   * com a ordem do idioma (localeCompare, "Loja 2" antes de "Loja 10"); vazios sempre no fim.
   */
  compare?: ((a: T, b: T) => number) | undefined;
  /** Some quando a tabela está em lista (`narrowLayout="list"`): deixe só o que importa no celular. */
  hideWhenNarrow?: boolean | undefined;
  /** Em lista (`narrowLayout="list"`), fica na linha do nome, à direita e sem o nome da coluna: o ⋯ das ações da linha. */
  topWhenNarrow?: boolean | undefined;
  /** Em lista (`narrowLayout="list"`), o nome da coluna em cima e o conteúdo na largura toda embaixo (para campos). */
  stackWhenNarrow?: boolean | undefined;
}

/** A coluna ordenada e o sentido. */
export interface DataTableSort {
  key: string;
  direction: "ascending" | "descending";
}

export interface DataTableProps<T>
  extends StylesApiProps<"root" | "footer" | "check" | "empty" | "total" | "cellLabel" | "narrowBar" | "narrowTitle" | "expand" | "detail" | "pageSize">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children" | "aria-label"> {
  /** As colunas, na ordem. A primeira é o cabeçalho da linha (o nome que o leitor de tela anuncia em cada célula). */
  columns: DataTableColumn<T>[];
  /** As linhas: todas (paginação no cliente) ou só as da página (`manual`). */
  rows: T[];
  /** Id estável da linha (chave do React e valor da seleção). */
  getRowId: (row: T) => string;
  /** Nome da linha para o leitor de tela ("Selecionar Lume Jardins"). Padrão: o valor da primeira coluna. */
  getRowLabel?: ((row: T) => string) | undefined;
  /** Legenda da tabela (embaixo), que também é o nome dela para o leitor de tela. */
  caption?: ReactNode;
  /** Nome da tabela quando não há legenda. */
  "aria-label"?: string | undefined;

  /** Ordenação atual (controlado); null é sem ordenação. */
  sort?: DataTableSort | null | undefined;
  /** Ordenação inicial (não controlado). Padrão: a primeira coluna `sortable`, crescente (fora de `manual`); null começa sem ordem. */
  defaultSort?: DataTableSort | null | undefined;
  /** Clique num cabeçalho ordenável. */
  onSortChange?: ((sort: DataTableSort | null) => void) | undefined;

  /**
   * Linhas por página: liga a paginação (controlado, com `onPageSizeChange`). Sem ela nem `paginated`/`defaultPageSize`/`pageSizeOptions`, todas as linhas aparecem.
   * `"fit"`: as linhas que cabem na janela, sem rolar a página, pela altura de cada uma (no mínimo 3; em lista no celular, 20).
   * Mede a página 1, e as outras ficam com o tamanho dela; mudou a janela, a largura ou o zoom, mede de novo e segue na página que
   * tem a primeira linha que estava à vista (`onPageChange` e `onPageSizeChange`, nesta ordem). Sem seletor de linhas por página.
   * O número vai para `onPageSizeChange` assim que é medido, mesmo sem mudar: em `manual`, busque a primeira página só depois dele.
   */
  pageSize?: number | "fit" | undefined;
  /** Liga a paginação com o tamanho padrão (20 por página), sem o app escolher o número. */
  paginated?: boolean | undefined;
  /** Linhas por página no começo (não controlado). Padrão: 20 (se `pageSizeOptions` não tiver 20, a primeira delas). */
  defaultPageSize?: number | undefined;
  /**
   * Opções do seletor "Linhas por página" no rodapé ([25, 50, 100]); com elas, o rodapé aparece mesmo com uma página só.
   * Um `pageSize`/`defaultPageSize` fora delas entra no seletor, na ordem (10 com [25, 50] mostra 10, 25 e 50).
   */
  pageSizeOptions?: number[] | undefined;
  /**
   * Troca no seletor de linhas por página. A página vai junto (`onPageChange`) para a que contém a primeira linha que
   * estava à vista: da 3 de 25 (linhas 51–75) para 50 por página, vai para a 2 (51–100). Em `manual`, busque de novo aqui.
   */
  onPageSizeChange?: ((pageSize: number) => void) | undefined;
  /** Página atual, a partir de 1 (controlado). Volta para 1 quando a ordenação muda. */
  page?: number | undefined;
  /** Página inicial (não controlado). Padrão: 1. */
  defaultPage?: number | undefined;
  onPageChange?: ((page: number) => void) | undefined;
  /** Total de linhas, para o número de páginas e o "21–40 de 340". Padrão: `rows.length`. Use com `manual`. */
  total?: number | undefined;
  /**
   * Ordenação e paginação no servidor: a tabela não ordena nem corta `rows` (que já são as da página). Controle
   * `sort` e `page`, busque de novo em `onSortChange` e `onPageChange`, e passe `total`.
   */
  manual?: boolean | undefined;

  /** Caixa de marcar em cada linha e "selecionar todas desta página" no cabeçalho. */
  selectable?: boolean | undefined;
  /** Ids escolhidos (controlado). */
  selectedIds?: string[] | undefined;
  /** Ids escolhidos no começo (não controlado). */
  defaultSelectedIds?: string[] | undefined;
  onSelectedIdsChange?: ((ids: string[]) => void) | undefined;
  /** Botões da barra de ações que sobe com a seleção ("2 selecionadas · Mover · Excluir"). Sem eles, não há barra. */
  actions?: ReactNode;

  /** Carregando: blocos do Skeleton no lugar das linhas (uma página, ou 5) e `aria-busy` na tabela. Os blocos esperam 1 s para aparecer, como o SkeletonLoader; até lá, as linhas guardam a altura em branco. */
  loading?: boolean | undefined;
  /** O que aparece sem linhas. Padrão: EmptyState com `messages.emptyTable` ("Nada para mostrar"). */
  emptyState?: ReactNode;
  /**
   * Os dados não carregaram: no corpo, no lugar das linhas, o EmptyState variant="error" ("Esta parte não carregou");
   * o resto da tela segue. true usa o padrão; um nó (um EmptyState variant="error" com título próprio) o substitui.
   */
  error?: ReactNode;
  /** Com `error` (true): o botão "Tentar de novo" no estado de falha. */
  onRetry?: (() => void) | undefined;
  /**
   * O que aparece embaixo da linha aberta (os itens da nota, as parcelas do título): liga a coluna da seta no começo.
   * O detalhe ocupa a parte visível da tabela e fica no lugar ao rolar para o lado; em lista (`narrowLayout="list"`),
   * fica embaixo da ficha. No celular, prefira `narrowLayout="list"`: a ficha mostra a linha e o detalhe sem rolar para o lado.
   */
  expandedRowContent?: ((row: T) => ReactNode) | undefined;
  /** Ids das linhas abertas (controlado). A chave é o id: ordenar ou trocar de página não abre outra linha. */
  expandedRowIds?: string[] | undefined;
  /** Ids das linhas abertas no começo (não controlado). */
  defaultExpandedRowIds?: string[] | undefined;
  /** Clique na seta de uma linha: os ids abertos depois dele. */
  onExpandedRowIdsChange?: ((ids: string[]) => void) | undefined;
  /** Nome do botão da seta para o leitor de tela ("Itens da NF 48.392"). Padrão: `messages.expandRow` com o nome da linha ("Detalhes de NF 48.392"). */
  getExpandLabel?: ((row: T) => string) | undefined;
  /** Abre o detalhe da linha: clique em qualquer lugar da linha, menos na caixa de marcar e nos botões e links dela; no teclado, o nome da linha vira botão. */
  onRowClick?: ((row: T) => void) | undefined;

  /** Cabeçalho fixo ao rolar (com `maxHeight`). */
  stickyHeader?: boolean | undefined;
  /** Primeira coluna fixa ao rolar para o lado. */
  stickyFirstColumn?: boolean | undefined;
  /**
   * Com menos de 600 de espaço (da tabela, não da janela) ou quando as colunas não cabem nele: "scroll" rola para o lado; "list" põe cada linha numa ficha,
   * com o nome da coluna ao lado do valor, e a ordenação e o "selecionar todas" em cima. Padrão: scroll.
   */
  narrowLayout?: "scroll" | "list" | undefined;
  /**
   * Em lista, o título da ficha de cada linha. Sem ele, é a primeira coluna; com ele, a primeira coluna continua a
   * primeira na tabela e, na ficha, vira um campo com o nome dela.
   */
  narrowTitle?: ((row: T) => ReactNode) | undefined;
  /** Linhas alternadas. */
  striped?: boolean | undefined;
  /** Véu na linha sob o mouse (sempre ligado com `onRowClick`). */
  highlightOnHover?: boolean | undefined;
  /** Espaço acima e abaixo das células (padrão 3 = 12). Manda mais que `density`. */
  verticalSpacing?: Spacing | undefined;
  /** Altura das linhas: condensed, normal ou spacious (só o recuo vertical). Padrão: normal. */
  density?: TableDensity | undefined;
  /** Onde fica o conteúdo de cada célula na altura da linha: top, para comparar textos que quebram em alturas diferentes. Padrão: middle. */
  verticalAlign?: "middle" | "top" | undefined;
  /** Altura máxima da moldura; mais linhas rolam dentro dela. */
  maxHeight?: CSSProperties["maxHeight"];
}

const ler = (row: unknown, key: string): unknown => (row as Record<string, unknown>)[key];
const vazio = (v: unknown) => v === null || v === undefined || v === "";

/** Tabela pronta: colunas e linhas, com ordenação, seleção com barra de ações, paginação e os estados de carregando, vazio e falha. */
export function DataTable<T>(props: DataTableProps<T>) {
  const { locale, messages } = useCountifyTheme();
  const {
    columns, rows, getRowId, getRowLabel, caption, "aria-label": ariaLabel,
    sort, defaultSort, onSortChange,
    pageSize, paginated, defaultPageSize, pageSizeOptions, onPageSizeChange, page, defaultPage, onPageChange, total, manual,
    selectable, selectedIds, defaultSelectedIds, onSelectedIdsChange, actions,
    expandedRowContent, expandedRowIds, defaultExpandedRowIds, onExpandedRowIdsChange, getExpandLabel,
    loading, emptyState, error, onRetry, onRowClick,
    stickyHeader, stickyFirstColumn, striped, highlightOnHover, verticalSpacing, density, verticalAlign, maxHeight, narrowLayout = "scroll", narrowTitle,
    className, style, classNames, styles, ...rest
  } = useComponentProps("DataTable", {}, props);
  const getStyles = useStyles("DataTable", classes, { className, style, classNames, styles });

  // sem ordem pedida, a primeira coluna ordenável começa crescente; no manual, quem ordena é o servidor
  const ordenavel = manual ? undefined : columns.find((c) => c.sortable);
  const ordemInicial = defaultSort === undefined && ordenavel ? { key: ordenavel.key, direction: "ascending" as const } : (defaultSort ?? null);
  const [ordem, setOrdem] = useControllableState<DataTableSort | null>({ value: sort, defaultValue: ordemInicial, onChange: onSortChange });
  const ordenadas = useMemo(() => {
    const coluna = ordem && !manual ? columns.find((c) => c.key === ordem.key) : undefined;
    if (!ordem || !coluna) return rows;
    const sinal = ordem.direction === "ascending" ? 1 : -1;
    const texto = new Intl.Collator(locale, { numeric: true });
    return [...rows].sort((a, b) => {
      if (coluna.compare) return sinal * coluna.compare(a, b);
      const va = ler(a, coluna.key);
      const vb = ler(b, coluna.key);
      // vazios ("Sem categoria" com traços) ficam no fim nos dois sentidos
      if (vazio(va) || vazio(vb)) return Number(vazio(va)) - Number(vazio(vb));
      return sinal * (typeof va === "string" && typeof vb === "string" ? texto.compare(va, vb) : Number(va) - Number(vb));
    });
  }, [rows, columns, ordem, manual, locale]);

  const ajustar = pageSize === "fit";
  const [medida, setMedida] = useState(POR_PAGINA);
  const [porPagina, setPorPagina] = useControllableState<number | undefined>({
    value: ajustar ? medida : pageSize,
    defaultValue: defaultPageSize ?? (pageSizeOptions ? (pageSizeOptions.includes(POR_PAGINA) ? POR_PAGINA : pageSizeOptions[0]) : paginated ? POR_PAGINA : undefined),
    onChange: (n) => n && onPageSizeChange?.(n),
  });
  const linhas = total ?? rows.length;
  const paginas = porPagina ? Math.max(1, Math.ceil(linhas / porPagina)) : 1;
  const [paginaPedida, setPagina] = useControllableState({ value: page, defaultValue: defaultPage ?? 1, onChange: onPageChange });
  // a lista pode encolher (filtro, exclusão) e deixar a página pedida além da última
  const pagina = Math.min(paginaPedida, paginas);
  const visiveis = porPagina && !manual ? ordenadas.slice((pagina - 1) * porPagina, pagina * porPagina) : ordenadas;
  const trocarPorPagina = (v: string | null) => {
    const n = Number(v);
    if (!porPagina || !n) return;
    setPorPagina(n);
    // a primeira linha que estava à vista continua na página
    setPagina(Math.floor(((pagina - 1) * porPagina) / n) + 1);
  };

  // coluna de números começa do maior para o menor (como o Faturamento do W-Indicadores); texto, de A a Z
  const ordenar = (key: string) => {
    const primeira = columns.find((c) => c.key === key)?.numeric ? "descending" : "ascending";
    const outra = primeira === "ascending" ? "descending" : "ascending";
    setOrdem({ key, direction: ordem?.key === key && ordem.direction === primeira ? outra : primeira });
    if (porPagina) setPagina(1);
  };

  const [escolhidas, setEscolhidas] = useControllableState<string[]>({ value: selectedIds, defaultValue: defaultSelectedIds ?? [], onChange: onSelectedIdsChange });
  const idsDaPagina = visiveis.map(getRowId);
  const naPagina = idsDaPagina.filter((id) => escolhidas.includes(id)).length;
  const todasDaPagina = idsDaPagina.length > 0 && naPagina === idsDaPagina.length;
  const alternar = (id: string) => setEscolhidas((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const alternarPagina = () =>
    setEscolhidas((s) => (todasDaPagina ? s.filter((id) => !idsDaPagina.includes(id)) : [...s, ...idsDaPagina.filter((id) => !s.includes(id))]));

  const [abertas, setAbertas] = useControllableState<string[]>({ value: expandedRowIds, defaultValue: defaultExpandedRowIds ?? [], onChange: onExpandedRowIdsChange });
  const alternarAberta = (id: string) => setAbertas((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const baseId = useId();

  const [primeira] = columns;
  const rotulo = (row: T) => {
    const v = primeira && ler(row, primeira.key);
    return getRowLabel?.(row) ?? (typeof v === "string" || typeof v === "number" ? String(v) : "");
  };
  const conteudo = (coluna: DataTableColumn<T>, row: T): ReactNode => {
    if (coluna.render) return coluna.render(row);
    const v = ler(row, coluna.key);
    if (vazio(v)) return null;
    return typeof v === "number" ? formatNumber(v, { locale }) : (v as ReactNode);
  };
  // na ficha, a linha sem valor não diz nada: some. O traço é como os apps marcam o vazio na tabela
  const semValor = (v: ReactNode) => !hasContent(v) || v === "—";
  const celula = (c: DataTableColumn<T>, row: T) => {
    const valor = conteudo(c, row);
    return (
      <Table.Td key={c.key} {...papel("cell")} {...estreita(c)} data-no-value={semValor(valor) || undefined} numeric={c.numeric}>
        {dica(c)}
        {valor}
      </Table.Td>
    );
  };
  const abrir = onRowClick
    ? (row: T) => (e: MouseEvent<HTMLTableRowElement>) => {
        // a caixa de marcar e os botões e links da linha fazem só o que é deles; no teclado, o nome da linha é o botão que abre
        if (!(e.target as Element).closest("button, a, input, label, select, textarea, [data-row-select], [data-row-expand]")) onRowClick(row);
      }
    : undefined;
  const emLista = narrowLayout === "list";
  // em lista, o CSS troca o display das partes da tabela, o que apagaria o significado delas para o leitor de tela
  const papel = (role: string) => (emLista ? { role } : {});
  const dica = (c: DataTableColumn<T>) => emLista && <span data-cell-label {...getStyles("cellLabel")}>{c.title}</span>;
  // data-fixed-width: a coluna com `width` manda na largura do campo da célula (ver o CSS)
  const estreita = (c: DataTableColumn<T>) => ({ "data-hide-narrow": c.hideWhenNarrow || undefined, "data-stack-narrow": c.stackWhenNarrow || undefined, "data-top-narrow": c.topWhenNarrow || undefined, "data-fixed-width": c.width !== undefined || undefined, "data-wrap": c.wrap || undefined });
  const tituloNaLista = emLista && narrowTitle !== undefined;
  const ordenaveis = columns.filter((c) => c.sortable);
  const todas = (aVista = false) => (
    <Checkbox
      {...(aVista ? { label: messages.selectPageRows } : { "aria-label": messages.selectPageRows })}
      checked={todasDaPagina}
      indeterminate={naPagina > 0 && !todasDaPagina}
      disabled={loading || idsDaPagina.length === 0}
      onChange={alternarPagina}
    />
  );
  // a barra de ações é fixa na tela: fica no meio da tabela, e não da janela (que inclui o menu lateral)
  const meio = useRef<HTMLSpanElement>(null);
  const [centro, setCentro] = useState<number>();
  const comBarra = actions !== undefined && escolhidas.length > 0;
  useEffect(() => {
    const el = meio.current;
    if (!comBarra || !el) return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      setCentro(r.left + r.width / 2);
    };
    medir();
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir);
    observador?.observe(el);
    window.addEventListener("resize", medir);
    return () => {
      observador?.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [comBarra]);
  const colunasNoTotal = columns.length + (selectable ? 1 : 0) + (expandedRowContent ? 1 : 0);
  // narrowLayout="list": vira lista (data-list) com a moldura abaixo de 600 px ou quando as colunas não cabem nela. Em lista, a tabela
  // se mede de novo fora dela no mesmo quadro (nada se pinta): uma medida antiga, mais larga, a deixava em lista para sempre. Enquanto
  // mede, a altura da raiz e a rolagem da moldura ficam presas, para a página não perder a rolagem
  const moldura = useRef<HTMLDivElement>(null);
  const regua = useRef<HTMLSpanElement>(null);
  const escala = useScreenScale();
  const decidirLista = () => {
    const el = moldura.current;
    const raiz = el?.parentElement;
    if (!el || !raiz) return;
    const emFicha = raiz.hasAttribute("data-list");
    // a barra que as próprias fichas fazem aparecer não conta: senão, a tabela que cabe não voltaria
    const estreita = el.clientWidth + barrasEmVolta(el) < 600 * escala;
    if (emFicha && estreita) return;
    const altura = raiz.style.getPropertyValue("min-height");
    const topo = el.scrollTop;
    if (emFicha) {
      raiz.style.setProperty("min-height", `${raiz.offsetHeight}px`);
      raiz.removeAttribute("data-list");
    }
    raiz.toggleAttribute("data-list", estreita || el.scrollWidth > el.clientWidth);
    if (emFicha) {
      raiz.style.setProperty("min-height", altura);
      el.scrollTop = topo;
    }
  };
  useLayoutEffect(() => {
    if (emLista) decidirLista();
  });
  useLayoutEffect(() => {
    const el = regua.current;
    const raiz = moldura.current?.parentElement;
    if (!emLista || !el) return;
    // a régua não tem altura: a troca de modo não a mexe. Decide no quadro seguinte: dentro do observador, a troca mudava a altura
    // do que outros observadores vigiam ("ResizeObserver loop" no Safari)
    let quadro = 0;
    const deNovo = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(decidirLista);
    };
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(deNovo);
    observador?.observe(el);
    // com a letra provisória, mais larga, as colunas podiam não caber
    const pararDeEsperar = onFontsReady(deNovo);
    return () => {
      pararDeEsperar();
      cancelAnimationFrame(quadro);
      observador?.disconnect();
      raiz?.removeAttribute("data-list");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- decidirLista muda a cada render, e só a escala muda a conta dela
  }, [emLista, escala]);
  // depois de decidir se vira lista: em fichas, a página tem outro tamanho
  useLinhasQueCabem({ ligada: ajustar, moldura, decidirModo: () => emLista && decidirLista(), ids: loading ? null : idsDaPagina, total: linhas, pagina, irPara: setPagina, aoMudar: (n) => (setMedida(n), onPageSizeChange?.(n)) });

  const focoDaBarra = useFocoDaBarra({ moldura, ids: idsDaPagina, escolhidas, loading });

  return (
    <div {...rest} data-narrow={narrowLayout} data-selectable={selectable || undefined} data-expandable={expandedRowContent ? true : undefined} data-with-bar={comBarra || undefined} {...getStyles("root")}>
      <Table.ScrollContainer ref={moldura} maxHeight={maxHeight}>
        {emLista && (selectable || ordenaveis.length > 0) && (
          <div {...getStyles("narrowBar")}>
            {selectable && todas(true)}
            {ordenaveis.length > 0 && (
              <Select
                aria-label={messages.sortBy}
                placeholder={messages.sortBy}
                size="sm"
                allowDeselect={false}
                value={ordem ? `${ordem.direction}:${ordem.key}` : null}
                onChange={(v) => {
                  if (v === null) return;
                  const [direction, ...key] = v.split(":");
                  setOrdem({ key: key.join(":"), direction: direction as DataTableSort["direction"] });
                  if (porPagina) setPagina(1);
                }}
                data={ordenaveis.flatMap((c) =>
                  (["ascending", "descending"] as const).map((d) => ({ value: `${d}:${c.key}`, label: messages.sortOption(typeof c.title === "string" ? c.title : c.key, d) })),
                )}
              />
            )}
          </div>
        )}
        <Table
          {...papel("table")}
          aria-label={ariaLabel}
          aria-busy={loading || undefined}
          stickyHeader={stickyHeader}
          stickyFirstColumn={stickyFirstColumn}
          striped={striped}
          highlightOnHover={highlightOnHover || !!onRowClick}
          verticalSpacing={verticalSpacing}
          density={density}
        >
          {caption !== undefined && <Table.Caption>{caption}</Table.Caption>}
          <Table.Thead {...papel("rowgroup")}>
            <Table.Tr {...papel("row")}>
              {selectable && (
                <Table.Th {...papel("columnheader")} {...getStyles("check")}>
                  {todas()}
                </Table.Th>
              )}
              {expandedRowContent && (
                <Table.Th {...papel("columnheader")} data-row-expand {...getStyles("expand")}>
                  <VisuallyHidden>{messages.rowDetails}</VisuallyHidden>
                </Table.Th>
              )}
              {columns.map((c) => (
                <Table.Th
                  key={c.key}
                  {...papel("columnheader")}
                  numeric={c.numeric}
                  style={c.width === undefined ? undefined : { width: sizeValue(c.width), minWidth: sizeValue(c.width) }}
                  sort={c.sortable ? (ordem?.key === c.key ? ordem.direction : "none") : undefined}
                  onSort={c.sortable ? () => ordenar(c.key) : undefined}
                >
                  {c.title}
                </Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody {...papel("rowgroup")} data-align-top={verticalAlign === "top" || undefined}>
            {loading ? (
              Array.from({ length: porPagina ?? 5 }, (_, i) => (
                <Table.Tr key={i} {...papel("row")}>
                  {selectable && <Table.Td {...papel("cell")} data-row-select {...getStyles("check")} />}
                  {expandedRowContent && <Table.Td {...papel("cell")} data-row-expand {...getStyles("expand")} />}
                  {columns.map((c) => (
                    <Table.Td key={c.key} {...papel("cell")} {...estreita(c)}>
                      <Skeleton delay={1000} />
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))
            ) : error || visiveis.length === 0 ? (
              <Table.Tr {...papel("row")}>
                <Table.Td colSpan={colunasNoTotal} {...papel("cell")} data-empty {...getStyles("empty")}>
                  {error === true ? <EmptyState variant="error" onRetry={onRetry} /> : error || (emptyState ?? <EmptyState title={messages.emptyTable} />)}
                </Table.Td>
              </Table.Tr>
            ) : (
              visiveis.map((row, indice) => {
                const id = getRowId(row);
                const nome = rotulo(row);
                const aberta = !!expandedRowContent && abertas.includes(id);
                const detalheId = `${baseId}-${String(indice)}`;
                return (
                  <Fragment key={id}>
                    <Table.Tr {...papel("row")} data-clickable={onRowClick ? true : undefined} data-expanded={aberta || undefined} onClick={abrir?.(row)}>
                      {selectable && (
                        <Table.Td {...papel("cell")} data-row-select {...getStyles("check")}>
                          <Checkbox aria-label={messages.selectRow(nome)} checked={escolhidas.includes(id)} onChange={() => alternar(id)} />
                        </Table.Td>
                      )}
                      {expandedRowContent && (
                        <Table.Td {...papel("cell")} data-row-expand {...getStyles("expand")}>
                          <ActionIcon
                            aria-label={getExpandLabel?.(row) ?? messages.expandRow(nome)}
                            aria-expanded={aberta}
                            aria-controls={detalheId}
                            color="text2"
                            onClick={() => alternarAberta(id)}
                          >
                            <Icon name="chevron-right" size="sm" />
                          </ActionIcon>
                        </Table.Td>
                      )}
                      {columns.map((c, i) =>
                        i === 0 ? (
                          <Table.Th key={c.key} scope="row" {...papel("rowheader")} data-wrap={c.wrap || undefined} {...(tituloNaLista ? estreita(c) : {})} numeric={c.numeric}>
                            {tituloNaLista && dica(c)}
                            {onRowClick ? <UnstyledButton onClick={() => onRowClick(row)}>{conteudo(c, row)}</UnstyledButton> : conteudo(c, row)}
                          </Table.Th>
                        ) : (
                          celula(c, row)
                        ),
                      )}
                      {/* no fim: os seletores de posição da tabela (coluna fixa) não o contam; na ficha, o CSS o põe em cima */}
                      {tituloNaLista && (
                        <Table.Td {...papel("cell")} data-narrow-title {...getStyles("narrowTitle")}>
                          {narrowTitle(row)}
                        </Table.Td>
                      )}
                    </Table.Tr>
                    {aberta && (
                      <Table.Tr {...papel("row")} data-detail>
                        <Table.Td id={detalheId} colSpan={colunasNoTotal} {...papel("cell")} {...getStyles("detail")}>
                          <div className={classes["detailBody"]} role="group" aria-label={getExpandLabel?.(row) ?? messages.expandRow(nome)}>{expandedRowContent(row)}</div>
                        </Table.Td>
                      </Table.Tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </Table.Tbody>
          {!loading && !error && visiveis.length > 0 && columns.some((c) => c.total !== undefined) && (
            <Table.Tfoot {...papel("rowgroup")}>
              <Table.Tr {...papel("row")}>
                {selectable && <Table.Td {...papel("cell")} data-row-select {...getStyles("total")} />}
                {expandedRowContent && <Table.Td {...papel("cell")} data-row-expand {...getStyles("total")} />}
                {columns.map((c, i) => {
                  const total = typeof c.total === "number" ? formatNumber(c.total, { locale }) : c.total;
                  return i === 0 ? (
                    <Table.Th key={c.key} scope="row" {...papel("rowheader")} numeric={c.numeric} {...getStyles("total")}>{total}</Table.Th>
                  ) : (
                    <Table.Td key={c.key} {...papel("cell")} {...estreita(c)} data-no-value={total === undefined || undefined} numeric={c.numeric} {...getStyles("total")}>{total !== undefined && dica(c)}{total}</Table.Td>
                  );
                })}
              </Table.Tr>
            </Table.Tfoot>
          )}
        </Table>
      </Table.ScrollContainer>
      {!error && porPagina !== undefined && (paginas > 1 || (pageSizeOptions !== undefined && linhas > 0)) && (
        <div data-pages {...getStyles("footer")}>
          {pageSizeOptions && !ajustar && (
            <Select
              label={messages.rowsPerPage}
              size="sm"
              allowDeselect={false}
              data={[...new Set([...pageSizeOptions, porPagina])].sort((a, b) => a - b).map(String)}
              value={String(porPagina)}
              onChange={trocarPorPagina}
              {...getStyles("pageSize")}
            />
          )}
          {/* trocar de página muda a tabela inteira sem mexer no foco: a faixa nova é anunciada */}
          <span aria-live="polite">
            {messages.pageRange(
              formatNumber((pagina - 1) * porPagina + 1, { locale }),
              formatNumber(Math.min(pagina * porPagina, linhas), { locale }),
              formatNumber(linhas, { locale }),
            )}
          </span>
          <Pagination total={paginas} value={pagina} onChange={setPagina} />
        </div>
      )}
      {emLista && <span ref={regua} aria-hidden className={classes.middle} />}
      {selectable && (
        <>
          <span ref={meio} aria-hidden className={classes.middle} />
          <VisuallyHidden role="status">{escolhidas.length > 0 ? messages.selectedCount(escolhidas.length) : ""}</VisuallyHidden>
          {actions !== undefined && (
            <ActionBar {...focoDaBarra} opened={escolhidas.length > 0} aria-label={messages.selectionActions} style={centro === undefined ? undefined : { left: centro }}>
              {/* ao sair, a barra some sem o "0 selecionadas" */}
              {escolhidas.length > 0 && <span className={classes.selectedCount}>{messages.selectedCount(escolhidas.length)}</span>}
              {actions}
              {/* no fim: sem espaço, é a primeira a ir para o ⋯ */}
              {escolhidas.length > 0 && <Button variant="subtle" onClick={() => setEscolhidas([])}>{messages.clearSelection}</Button>}
            </ActionBar>
          )}
        </>
      )}
    </div>
  );
}
