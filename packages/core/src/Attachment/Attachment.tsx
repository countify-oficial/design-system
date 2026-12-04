import { formatBytes, formatNumber, hasContent, useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { createContext, Fragment, useContext, useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { FileIcon } from "../FileIcon/FileIcon";
import { Icon } from "../Icon/Icon";
import { Progress } from "../Progress/Progress";
import { useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import classes from "./Attachment.module.css";

// dentro do Attachment.Group (ul) cada anexo vira li
const NoGrupo = createContext(false);

export interface AttachmentProps
  extends StylesApiProps<"root" | "icon" | "body" | "name" | "meta" | "progress" | "error" | "actions">,
    Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children"> {
  /** O nome do arquivo ("NFe-48392.xml"). Quebra em várias linhas sem estourar; o ícone sai da extensão dele. */
  name: string;
  /** O tipo MIME, para o ícone quando o nome não tem extensão. */
  type?: string | undefined;
  /** O tamanho em bytes: aparece formatado ("18 KB"). */
  size?: number | undefined;
  /** Texto livre depois do tamanho ("Validado na SEFAZ"; aceita um Badge com variant dot). */
  description?: ReactNode;
  /** done: enviado. uploading: a barra e "enviando, 60%". error: a mensagem de `error` em vermelho. Padrão: done. */
  status?: "done" | "uploading" | "error" | undefined;
  /** Com status uploading: quanto já foi, de 0 a 100. */
  progress?: number | undefined;
  /** Com status error: o motivo ("Acima do limite de 10 MB"). O leitor de tela avisa quando aparece. */
  error?: ReactNode;
  /** O nome vira link para abrir o arquivo. */
  href?: string | undefined;
  /** O nome vira botão (abrir uma prévia, por exemplo). Sem efeito com `href`. */
  onOpen?: (() => void) | undefined;
  /** Mostra o botão de baixar ("Baixar NFe-48392.xml"). */
  onDownload?: (() => void) | undefined;
  /** Mostra o botão de tirar o anexo ("Remover NFe-48392.xml"). */
  onRemove?: (() => void) | undefined;
  /** Mostra o botão de cancelar o envio ("Cancelar o envio de DANFE-48392.pdf"). */
  onCancel?: (() => void) | undefined;
  /** Outros botões, depois dos de baixar, tirar e cancelar: ActionIcon com o nome do arquivo no aria-label. */
  actions?: ReactNode;
}

const limitar = (n: number) => Math.min(100, Math.max(0, n));

/**
 * Um arquivo anexado, numa linha: o ícone do tipo, o nome, o tamanho, a situação (enviado, enviando com a barra, erro) e
 * os botões. Vai logo abaixo do Dropzone ou dentro de um cartão; vários, dentro de um Attachment.Group.
 */
function AttachmentRoot(props: AttachmentProps) {
  const messages = useMessages();
  const { locale } = useCountifyTheme();
  const {
    name, type, size, description, status = "done", progress = 0, error, href, onOpen, onDownload, onRemove, onCancel, actions,
    className, style, classNames, styles, ...rest
  } = useComponentProps("Attachment", {}, props);
  const getStyles = useStyles("Attachment", classes, { className, style, classNames, styles });
  const id = useId();
  const p = limitar(progress);
  const enviando = status === "uploading";
  const meta = [
    size === undefined ? undefined : formatBytes(size, locale),
    description,
    enviando ? messages.uploading(formatNumber(p / 100, { locale, format: { style: "percent", maximumFractionDigits: 0 } })) : undefined,
  ].filter(hasContent);
  // o ref e as props de div valem para o li
  const Raiz = (useContext(NoGrupo) ? "li" : "div") as "div";
  const nome = { id, ...getStyles("name") };
  const botao = (rotulo: string, icone: "download" | "trash" | "close", acao: () => void) => (
    <ActionIcon aria-label={rotulo} color="text2" onClick={acao}>
      <Icon name={icone} size="sm" />
    </ActionIcon>
  );
  return (
    <Raiz data-status={status} {...rest} {...getStyles("root")}>
      <FileIcon name={name} type={type} {...getStyles("icon")} />
      <div {...getStyles("body")}>
        {href ? (
          <a href={href} {...nome}>{name}</a>
        ) : onOpen ? (
          <UnstyledButton onClick={onOpen} {...nome}>{name}</UnstyledButton>
        ) : (
          <span {...nome}>{name}</span>
        )}
        {meta.length > 0 && (
          <span {...getStyles("meta")}>
            {meta.map((m, i) => (
              <Fragment key={i}>
                {i > 0 && " · "}
                {m}
              </Fragment>
            ))}
          </span>
        )}
        {enviando && <Progress value={p} aria-labelledby={id} {...getStyles("progress")} />}
        {status === "error" && hasContent(error) && (
          <span role="alert" {...getStyles("error")}>
            {error}
          </span>
        )}
      </div>
      {(onDownload || onRemove || onCancel || hasContent(actions)) && (
        <div {...getStyles("actions")}>
          {onDownload && botao(messages.downloadFile(name), "download", onDownload)}
          {onRemove && botao(messages.remove(name), "trash", onRemove)}
          {onCancel && botao(messages.cancelUpload(name), "close", onCancel)}
          {actions}
        </div>
      )}
    </Raiz>
  );
}

export interface AttachmentGroupProps extends StylesApiProps, Omit<ComponentPropsWithRef<"ul">, "className" | "style"> {
  /** Os Attachment. */
  children?: ReactNode;
}

const grupo = { root: classes["group"] ?? "" };

/** A lista de anexos (ul; cada Attachment vira li), com 8 entre eles. */
function AttachmentGroup(props: AttachmentGroupProps) {
  const { children, className, style, classNames, styles, ...rest } = useComponentProps("AttachmentGroup", {}, props);
  const getStyles = useStyles("AttachmentGroup", grupo, { className, style, classNames, styles });
  return (
    <ul {...rest} {...getStyles("root")}>
      <NoGrupo value>{children}</NoGrupo>
    </ul>
  );
}

export const Attachment = Object.assign(AttachmentRoot, { Group: AttachmentGroup });
