import { useId } from "@countify-oficial/hooks";
import { hasContent, useComponentProps } from "@countify-oficial/provider";
import { useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from "react";
import { Checkbox } from "../Checkbox/Checkbox";
import { useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import classes from "./RecordList.module.css";

/** Um registro, em duas linhas. */
export interface RecordListItem {
  /** Identificador único: é o que `active`, `onOpen` e `selectedIds` usam. */
  id: string;
  /** A linha de cima, em negrito médio (o fornecedor). Uma linha só: o que não cabe termina em "…". */
  title: ReactNode;
  /** À direita da linha de cima (o valor). */
  end?: ReactNode;
  /** A linha de baixo, em texto 2 (a loja e o número). Uma linha só. */
  description?: ReactNode;
  /** À direita da linha de baixo (o prazo, um Badge). O comprido quebra a linha antes de passar da metade. */
  descriptionEnd?: ReactNode;
  /** O nome da caixa de marcar para o leitor de tela ("Nota 1003 de Aurora"). Sem ele, a linha não tem caixa (a que não se marca), e o texto continua na coluna das outras. */
  selectLabel?: string | undefined;
}

export interface RecordListGroup {
  id: string;
  /** O nome do grupo, acima das linhas dele. Sem ele, as linhas vêm direto. */
  label?: string | undefined;
  items: RecordListItem[];
}

export interface RecordListProps
  extends StylesApiProps<"root" | "groupLabel" | "list" | "item" | "select" | "open" | "title" | "end" | "description" | "bar">,
    Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children"> {
  /** Os registros, na ordem em que aparecem. O grupo vazio some. */
  groups: RecordListGroup[];
  /** O registro aberto, cujo detalhe o app mostra ao lado: fundo da tinta e aria-current. */
  active?: string | null | undefined;
  /** Clique, Enter ou espaço num registro. */
  onOpen: (id: string) => void;
  /** Os marcados. */
  selectedIds?: string[] | undefined;
  /** Com ela, cada linha com `selectLabel` tem uma caixa de marcar. */
  onSelectedIdsChange?: ((ids: string[]) => void) | undefined;
  /** O que se faz com os marcados, na barra do `selectionLabel`. */
  selectionActions?: ReactNode;
  /** Quantos estão marcados ("3 marcadas"), numa barra que fica à vista ao rolar, anunciado ao leitor de tela. */
  selectionLabel?: ReactNode;
  /** Onde a barra fica. bottom: presa embaixo, perto do polegar (celular). Padrão: top. */
  selectionPosition?: "top" | "bottom" | undefined;
}

/**
 * Lista de registros em duas linhas, para ficar ao lado do detalhe (MasterDetail panel): grupos com nome, o registro
 * aberto em destaque e caixas de marcar. Uma parada no Tab: as setas, Home e End andam entre as linhas, e o Tab seguinte
 * vai à caixa da linha.
 */
export function RecordList(props: RecordListProps) {
  const { groups, active, onOpen, selectedIds = [], onSelectedIdsChange, selectionActions, selectionLabel, selectionPosition = "top", className, style, classNames, styles, ...rest } = useComponentProps("RecordList", {}, props);
  const getStyles = useStyles("RecordList", classes, { className, style, classNames, styles });
  const base = useId();
  const [foco, setFoco] = useState<string | null>(null);
  const cheios = groups.filter((g) => g.items.length > 0);
  const ids = cheios.flatMap((g) => g.items.map((i) => i.id));
  // a parada do Tab: a última linha focada, senão a aberta, senão a primeira
  const parada = [foco, active].find((id) => id != null && ids.includes(id)) ?? ids[0];

  const aoTeclar = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const destino = { ArrowDown: Math.min(i + 1, ids.length - 1), ArrowUp: Math.max(i - 1, 0), Home: 0, End: ids.length - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    e.currentTarget.ownerDocument.getElementById(`${base}-${destino}`)?.focus();
  };
  const alternar = (id: string) => onSelectedIdsChange?.(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);

  const barra = (hasContent(selectionLabel) || hasContent(selectionActions)) && (
    <div data-position={selectionPosition} {...getStyles("bar")}>
      <span role="status">{selectionLabel}</span>
      {hasContent(selectionActions) && <div className={classes["barActions"]}>{selectionActions}</div>}
    </div>
  );

  return (
    <div {...rest} {...getStyles("root")}>
      {selectionPosition === "top" && barra}
      {cheios.map((g) => (
        <div key={g.id}>
          {g.label !== undefined && <h2 id={`${base}-g-${g.id}`} {...getStyles("groupLabel")}>{g.label}</h2>}
          <ul aria-labelledby={g.label !== undefined ? `${base}-g-${g.id}` : undefined} {...getStyles("list")}>
            {g.items.map((item) => {
              const i = ids.indexOf(item.id);
              return (
                <li
                  key={item.id}
                  data-active={item.id === active || undefined}
                  data-selected={selectedIds.includes(item.id) || undefined}
                  data-with-select={onSelectedIdsChange ? true : undefined}
                  {...getStyles("item")}
                >
                  {onSelectedIdsChange && (
                    <div {...getStyles("select")}>
                      {item.selectLabel === undefined ? (
                        <span className={classes["noCheckbox"]} />
                      ) : (
                        <Checkbox aria-label={item.selectLabel} tabIndex={item.id === parada ? 0 : -1} checked={selectedIds.includes(item.id)} onChange={() => alternar(item.id)} />
                      )}
                    </div>
                  )}
                  <UnstyledButton
                    id={`${base}-${i}`}
                    tabIndex={item.id === parada ? 0 : -1}
                    aria-current={item.id === active ? "true" : undefined}
                    onFocus={() => setFoco(item.id)}
                    onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => aoTeclar(e, i)}
                    onClick={() => onOpen(item.id)}
                    {...getStyles("open")}
                  >
                    <span {...getStyles("title")}>{item.title}</span>
                    <span {...getStyles("end")}>{item.end}</span>
                    <span {...getStyles("description")}>{item.description}</span>
                    <span data-below="" {...getStyles("end")}>{item.descriptionEnd}</span>
                  </UnstyledButton>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {selectionPosition === "bottom" && barra}
    </div>
  );
}
