import { useMediaQuery } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { breakpoints } from "@countify-oficial/tokens";
import { useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { Drawer } from "../Drawer/Drawer";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./FilterBar.module.css";

export interface FilterBarProps extends StylesApiProps<"root" | "search">, Omit<ComponentPropsWithRef<"div">, "className" | "style"> {
  /** A busca, sempre à vista: um SearchInput. */
  search?: ReactNode;
  /** Os filtros, em linha: FilterChip. Abaixo de 600, vão para a folha. */
  children?: ReactNode;
  /** O que a folha mostra no lugar dos mesmos filtros: campos com rótulo (Select, NativeSelect). */
  sheet?: ReactNode;
  /** Quantos filtros estão aplicados: "Filtros (2)". Padrão: 0. */
  count?: number | undefined;
  /** Tira todos os filtros. O botão só aparece com ela e com algum filtro aplicado. */
  onClear?: (() => void) | undefined;
  /** O botão que fecha a folha ("Ver 12 lojas"). Padrão: "Aplicar" do provider. */
  applyLabel?: ReactNode;
}

/** Busca e filtros de uma lista: em linha no computador; abaixo de 600, um botão abre os filtros numa folha. Os filtros valem na hora. */
export function FilterBar(props: FilterBarProps) {
  const messages = useMessages();
  const { search, children, sheet, count = 0, onClear, applyLabel, className, style, classNames, styles, ...rest } = useComponentProps("FilterBar", {}, props);
  const getStyles = useStyles("FilterBar", classes, { className, style, classNames, styles });
  const estreita = useMediaQuery(`(max-width: ${breakpoints.xs - 1}px)`);
  const [aberta, setAberta] = useState(false);
  const limpar = onClear && count > 0;
  return (
    <div {...rest} {...getStyles("root")}>
      {search !== undefined && <div {...getStyles("search")}>{search}</div>}
      {estreita ? (
        <Button variant="outline" size="sm" aria-haspopup="dialog" onClick={() => setAberta(true)}>{messages.filters(count)}</Button>
      ) : (
        <>
          {children}
          {limpar && <Button variant="subtle" size="sm" onClick={onClear}>{messages.clear}</Button>}
        </>
      )}
      <Drawer
        opened={estreita && aberta}
        onClose={() => setAberta(false)}
        title={messages.filters(0)}
        footer={
          <>
            {limpar && <Button variant="outline" size="sm" onClick={onClear}>{messages.clear}</Button>}
            <Button size="sm" onClick={() => setAberta(false)}>{applyLabel ?? messages.apply}</Button>
          </>
        }
      >
        {sheet ?? children}
      </Drawer>
    </div>
  );
}
