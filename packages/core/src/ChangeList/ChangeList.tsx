import { useControllableState, useId } from "@countify-oficial/hooks";
import { useComponentProps, useCountifyTheme } from "@countify-oficial/provider";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Avatar } from "../Avatar/Avatar";
import { Button } from "../Button/Button";
import { Collapse } from "../Collapse/Collapse";
import { Icon } from "../Icon/Icon";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./ChangeList.module.css";

/** Um campo alterado: o nome, o valor de antes e o de depois. */
export interface ChangeListChange {
  /** Nome do campo ("Preço de venda"). */
  field: ReactNode;
  /** Valor antes da alteração. Vazio (sem valor, null ou "") aparece como "—". */
  before?: ReactNode;
  /** Valor depois da alteração. Vazio aparece como "—". */
  after?: ReactNode;
}

export type ChangeListProps = StylesApiProps & Omit<ComponentPropsWithRef<"ol">, "className" | "style">;

export interface ChangeListEntryProps
  extends StylesApiProps<"root" | "header" | "avatar" | "summary" | "meta" | "toggle" | "table">, Omit<ComponentPropsWithRef<"li">, "className" | "style" | "title"> {
  /** Quem alterou ("Ana Lima"): vira as iniciais do avatar e o começo do resumo. */
  author: string;
  /** Foto de quem alterou. Sem ela (ou se não carregar), as iniciais. */
  avatar?: string | undefined;
  /** Quando: data e hora no formato do provider ("03/12/2026, 14:20"). */
  date: Date | string | number;
  /** O que foi alterado ("Caneca de porcelana"), ao lado da data. */
  subject?: ReactNode;
  /** Resumo próprio ("Bruno Reis criou o cadastro"). Padrão: "Ana Lima alterou 3 campos" do provider. */
  title?: ReactNode;
  /** Os campos alterados, na tabela Campo | Antes | Depois; sem nenhum antes (cadastro novo), Campo | Valor. */
  changes?: ChangeListChange[] | undefined;
  /** Campos à mostra (controlado). Com ele ou com `defaultOpened`, a entrada ganha o botão "Ver campos". */
  opened?: boolean | undefined;
  /** Campos à mostra no começo. Com `false`, a entrada começa recolhida, com o botão "Ver campos". */
  defaultOpened?: boolean | undefined;
  /** Ao abrir ou recolher os campos. */
  onOpenedChange?: ((opened: boolean) => void) | undefined;
}

const vazio = (v: ReactNode) => v === undefined || v === null || v === "";

/** Uma alteração da ChangeList: quem, quando, o resumo e os campos com o valor de antes e o de depois. */
export function ChangeListEntry(props: ChangeListEntryProps) {
  const { messages, locale } = useCountifyTheme();
  const {
    author, avatar, date, subject, title, changes = [], opened, defaultOpened, onOpenedChange, id,
    className, style, classNames, styles, ...rest
  } = useComponentProps("ChangeListEntry", {}, props);
  const getStyles = useStyles(
    "ChangeListEntry",
    {
      root: classes["entry"] ?? "", header: classes["header"] ?? "", avatar: classes["avatar"] ?? "", summary: classes["summary"] ?? "",
      meta: classes["meta"] ?? "", toggle: classes["toggle"] ?? "", table: classes["table"] ?? "",
    },
    { className, style, classNames, styles },
  );
  const base = useId(id);
  const [aberto, setAberto] = useControllableState({ value: opened, defaultValue: defaultOpened ?? true, onChange: onOpenedChange });
  const recolhe = (opened !== undefined || defaultOpened !== undefined) && changes.length > 0;
  const d = new Date(date);
  const valido = !Number.isNaN(d.getTime());
  const valor = (v: ReactNode, Tag: "del" | "ins") => (vazio(v) ? messages.emptyValue : <Tag>{v}</Tag>);
  // cadastro novo (nenhum antes): a coluna Antes seria toda "—", então fica Campo | Valor
  const semAntes = changes.every((c) => vazio(c.before));

  const tabela = changes.length > 0 && (
    <table {...getStyles("table")}>
      <thead>
        <tr>
          <th scope="col">{messages.changeField}</th>
          {!semAntes && <th scope="col">{messages.changeBefore}</th>}
          <th scope="col">{semAntes ? messages.changeValue : messages.changeAfter}</th>
        </tr>
      </thead>
      <tbody>
        {changes.map((c, i) => (
          <tr key={i}>
            <th scope="row">{c.field}</th>
            {!semAntes && <td>{valor(c.before, "del")}</td>}
            <td>{valor(c.after, "ins")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <li {...rest} id={id} {...getStyles("root")}>
      <div {...getStyles("header")}>
        <Avatar name={author} src={avatar} aria-hidden {...getStyles("avatar")} />
        <div>
          <span id={`${base}-resumo`} {...getStyles("summary")}>{title ?? messages.changedFields(author, changes.length)}</span>
          <span {...getStyles("meta")}>
            <time dateTime={valido ? d.toISOString() : undefined}>{valido ? d.toLocaleString(locale, { dateStyle: "short", timeStyle: "short" }) : null}</time>
            {subject !== undefined && <> · {subject}</>}
          </span>
        </div>
        {recolhe && (
          <Button
            variant="subtle"
            size="sm"
            aria-expanded={aberto}
            aria-controls={`${base}-campos`}
            aria-describedby={`${base}-resumo`}
            onClick={() => setAberto(!aberto)}
            rightSection={<Icon name="chevron-down" size="sm" />}
            {...getStyles("toggle")}
          >
            {aberto ? messages.hideChanges : messages.showChanges}
          </Button>
        )}
      </div>
      {recolhe ? <Collapse in={aberto} id={`${base}-campos`}>{tabela}</Collapse> : tabela}
    </li>
  );
}

function ChangeListRoot(props: ChangeListProps) {
  const { className, style, classNames, styles, ...rest } = useComponentProps("ChangeList", {}, props);
  const getStyles = useStyles("ChangeList", classes, { className, style, classNames, styles });
  return <ol {...rest} {...getStyles("root")} />;
}

/**
 * O que mudou no cadastro: a lista das alterações (histórico, auditoria), na ordem recebida (mande a mais recente
 * primeiro). Cada alteração é um ChangeList.Entry, com os campos numa tabela Campo | Antes | Depois; em espaço
 * estreito (menos de 600), cada campo vira um par: o nome em cima, antes → depois embaixo.
 */
export const ChangeList = Object.assign(ChangeListRoot, { Entry: ChangeListEntry });
