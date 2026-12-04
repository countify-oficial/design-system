import { useMediaQuery } from "@countify-oficial/hooks";
import { useComponentProps } from "@countify-oficial/provider";
import { breakpoints } from "@countify-oficial/tokens";
import { useLayoutEffect, useRef, type ComponentPropsWithRef, type ReactNode } from "react";
import { PageHeader } from "../PageHeader/PageHeader";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./MasterDetail.module.css";

export interface MasterDetailProps extends StylesApiProps<"root" | "listHeader" | "list" | "detailHeader" | "detail">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "title"> {
  /** A lista, com o próprio título. */
  list: ReactNode;
  /**
   * Acima da lista, na mesma linha do cabeçalho do item (a busca e um botão): a partir de 600, os dois cartões começam na
   * mesma altura, com ou sem item aberto. O primeiro filho estica; os outros ficam com a própria largura.
   */
  listHeader?: ReactNode;
  /** Há um item aberto. Abaixo de 600, mostra o detalhe no lugar da lista. */
  opened: boolean;
  /** O voltar do detalhe, que só aparece abaixo de 600. */
  onBack: () => void;
  /** Nome do voltar para o leitor de tela ("Lojas"). Padrão: "Voltar" do provider. */
  backLabel?: string | undefined;
  /** Título do item aberto. */
  title?: ReactNode;
  /** Ações do item aberto, à direita do título. */
  actions?: ReactNode;
  /** O detalhe; sem item aberto, o que aparece ao lado da lista (um EmptyState). */
  children?: ReactNode;
}

/** Lista e detalhe lado a lado; abaixo de 600, a lista e depois o detalhe, com voltar. Os dois ficam montados: dobrar o aparelho não perde o que se digitou. */
export function MasterDetail(props: MasterDetailProps) {
  const { list, listHeader, opened, onBack, backLabel, title, actions, children, className, style, classNames, styles, ...rest } = useComponentProps("MasterDetail", {}, props);
  const getStyles = useStyles("MasterDetail", classes, { className, style, classNames, styles });
  const estreita = useMediaQuery(`(max-width: ${breakpoints.xs - 1}px)`);
  const detalhe = useRef<HTMLDivElement>(null);
  const origem = useRef<HTMLElement>(null);
  const antes = useRef(opened);
  // numa tela só, quem tinha o foco some: ele vai para o detalhe e, ao voltar, para o item da lista
  useLayoutEffect(() => {
    if (antes.current === opened) return;
    antes.current = opened;
    if (opened) origem.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (estreita) (opened ? detalhe.current : origem.current)?.focus();
  }, [opened, estreita]);
  const cabecalho = opened && title !== undefined && (
    <PageHeader order={2} title={title} backLabel={backLabel} onBack={estreita ? onBack : undefined}>
      {actions}
    </PageHeader>
  );
  const comCabecalho = listHeader !== undefined && listHeader !== null;
  return (
    <div {...rest} data-opened={opened || undefined} data-with-list-header={comCabecalho || undefined} {...getStyles("root")}>
      {comCabecalho && <div {...getStyles("listHeader")}>{listHeader}</div>}
      <div {...getStyles("list")}>{list}</div>
      <div ref={detalhe} tabIndex={-1} {...getStyles("detail")}>
        {/* com listHeader, o cabeçalho do item tem a linha dele, ao lado do listHeader (vazia sem item aberto) */}
        {comCabecalho ? <div {...getStyles("detailHeader")}>{cabecalho}</div> : cabecalho}
        {comCabecalho ? <div>{children}</div> : children}
      </div>
    </div>
  );
}
