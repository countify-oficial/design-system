import { useMediaQuery } from "@countify-oficial/hooks";
import { useComponentProps } from "@countify-oficial/provider";
import { breakpoints } from "@countify-oficial/tokens";
import { useLayoutEffect, useRef, type ComponentPropsWithRef, type ReactNode } from "react";
import { PageHeader } from "../PageHeader/PageHeader";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./MasterDetail.module.css";

export interface MasterDetailProps extends StylesApiProps<"root" | "list" | "detail">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "title"> {
  /** A lista, com o próprio título. */
  list: ReactNode;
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
  const { list, opened, onBack, backLabel, title, actions, children, className, style, classNames, styles, ...rest } = useComponentProps("MasterDetail", {}, props);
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
  return (
    <div {...rest} data-opened={opened || undefined} {...getStyles("root")}>
      <div {...getStyles("list")}>{list}</div>
      <div ref={detalhe} tabIndex={-1} {...getStyles("detail")}>
        {opened && title !== undefined && <PageHeader title={title} backLabel={backLabel} onBack={estreita ? onBack : undefined}>{actions}</PageHeader>}
        {children}
      </div>
    </div>
  );
}
