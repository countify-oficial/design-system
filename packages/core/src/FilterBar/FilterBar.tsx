import { useMediaQuery, useScreenScale } from "@countify-oficial/hooks";
import { hasContent, useComponentProps, useMessages } from "@countify-oficial/provider";
import { breakpoints } from "@countify-oficial/tokens";
import { useMergeRefs } from "@floating-ui/react";
import { Children, createContext, useEffect, useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { Drawer } from "../Drawer/Drawer";
import { Stack } from "../Stack/Stack";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./FilterBar.module.css";

export interface FilterBarProps extends StylesApiProps<"root" | "search" | "actions" | "break">, Omit<ComponentPropsWithRef<"div">, "className" | "style"> {
  /** A busca, sempre à vista: um SearchInput. */
  search?: ReactNode;
  /** Os filtros, em linha: FilterChip. Abaixo de 600, vão para a folha. */
  children?: ReactNode;
  /** O que a folha mostra no lugar dos mesmos filtros: campos com rótulo (Select, NativeSelect). Com FilterSelect não precisa: ele vira campo sozinho. */
  sheet?: ReactNode;
  /** Quantos filtros estão aplicados: "Filtros (2)". Padrão: 0. */
  count?: number | undefined;
  /** Tira todos os filtros. O botão só aparece com ela e com algum filtro aplicado. */
  onClear?: (() => void) | undefined;
  /** O que fica à direita da busca ("Adicionar"). Com ele, a busca e as ações ficam na primeira linha e os filtros na de baixo. */
  actions?: ReactNode;
  /** Os filtros em linha ficam na segunda linha também sem ações, para a barra ser igual com e sem elas. */
  stacked?: boolean | undefined;
  /** O botão que fecha a folha ("Ver 12 lojas"). Padrão: "Aplicar" do provider. */
  applyLabel?: ReactNode;
}

/** Dentro da folha: o FilterSelect vira campo com rótulo. */
export const NaFolha = createContext(false);

/** Busca e filtros de uma lista: em linha quando a barra tem 600 ou mais de largura; abaixo disso, um botão abre os filtros numa folha. Os filtros valem na hora. */
export function FilterBar(props: FilterBarProps) {
  const messages = useMessages();
  const { search, children, sheet, actions, stacked, count = 0, onClear, applyLabel, ref, className, style, classNames, styles, ...rest } = useComponentProps("FilterBar", {}, props);
  const getStyles = useStyles("FilterBar", classes, { className, style, classNames, styles });
  // estreita é a barra, não a janela: numa tela ao lado de outra (ou num painel) ela cabe menos que a janela diz.
  // Sem ResizeObserver (e antes da primeira medida), vale a janela
  const janelaEstreita = useMediaQuery(`(max-width: ${breakpoints.xs - 1}px)`);
  const escala = useScreenScale();
  const [raiz, setRaiz] = useState<HTMLDivElement | null>(null);
  const [largura, setLargura] = useState<number>();
  useEffect(() => {
    if (!raiz || typeof ResizeObserver === "undefined") return;
    const observador = new ResizeObserver(([e]) => setLargura((e as Partial<ResizeObserverEntry> | undefined)?.contentRect?.width));
    observador.observe(raiz);
    return () => observador.disconnect();
  }, [raiz]);
  const estreita = largura === undefined ? janelaEstreita : largura < breakpoints.xs * escala;
  const refs = useMergeRefs([setRaiz, ref]);
  const [aberta, setAberta] = useState(false);
  const limpar = onClear && count > 0;
  // só a busca, sem filtro nenhum: na tela estreita não há o que abrir, então o botão "Filtros" não aparece
  const emLinha = Children.toArray(children).length > 0;
  const temFiltros = sheet !== undefined || emLinha;
  // só a folha, sem filtros em linha: o botão que a abre fica em qualquer largura
  const comBotao = temFiltros && (estreita || !emLinha);
  const emDuasLinhas = hasContent(actions) || (stacked && emLinha && !comBotao);
  return (
    <div {...rest} ref={refs} data-with-actions={emDuasLinhas || undefined} data-narrow={comBotao || undefined} {...getStyles("root")}>
      {search !== undefined && <div {...getStyles("search")}>{search}</div>}
      {comBotao ? (
        <Button variant="outline" size="sm" aria-haspopup="dialog" onClick={() => setAberta(true)}>{messages.filters(count)}</Button>
      ) : temFiltros && (
        <>
          {children}
          {limpar && <Button variant="subtle" size="sm" onClick={onClear}>{messages.clear}</Button>}
        </>
      )}
      {hasContent(actions) && <div {...getStyles("actions")}>{actions}</div>}
      {emDuasLinhas && <div aria-hidden {...getStyles("break")} />}
      <Drawer
        opened={comBotao && aberta}
        onClose={() => setAberta(false)}
        title={messages.filters(0)}
        footer={
          <>
            {limpar && <Button variant="outline" size="sm" onClick={onClear}>{messages.clear}</Button>}
            <Button size="sm" onClick={() => setAberta(false)}>{applyLabel ?? messages.apply}</Button>
          </>
        }
      >
        <NaFolha value>{sheet ?? <Stack>{children}</Stack>}</NaFolha>
      </Drawer>
    </div>
  );
}
