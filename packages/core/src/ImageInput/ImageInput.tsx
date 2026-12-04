import { useFileDrop, useId } from "@countify-oficial/hooks";
import { formatPercent, hasContent, matchesAccept, useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { useEffect, useRef, type ClipboardEvent, type ComponentPropsWithRef } from "react";
import { Button } from "../Button/Button";
import { FileButton } from "../FileButton/FileButton";
import { Icon } from "../Icon/Icon";
import { Image } from "../Image/Image";
import { InputWrapper, type InputWrapperOwnProps } from "../Input/Input";
import { Progress } from "../Progress/Progress";
import { useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import classes from "./ImageInput.module.css";

export interface ImageInputProps
  extends Omit<InputWrapperOwnProps, "id" | "children" | "classNames" | "styles">,
    // como no InputBase: root é a div de fora (com o rótulo); group, a do quadro e dos botões
    StylesApiProps<"root" | "label" | "required" | "description" | "error" | "group" | "box" | "add" | "image" | "progress" | "actions">,
    Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children" | "onChange" | "defaultValue"> {
  /** O endereço da foto (URL ou blob:); null: sem foto. */
  value: string | null;
  /**
   * O arquivo escolhido, solto ou colado (já filtrado por `accept`); null: Remover. O app envia e devolve o `value`.
   * Passe a foto pelo `reduceImage` antes de enviar: fica menor e perde o EXIF (a localização do GPS, o aparelho).
   */
  onChange: (file: File | null) => void;
  /** O arquivo escolhido, solto ou colado que não é de `accept` (para o app dizer o porquê). */
  onReject?: ((file: File) => void) | undefined;
  /**
   * Tipos aceitos. Sem `capture`: no celular, a escolha oferece a câmera e a galeria. Padrão: JPEG, PNG e WebP (o iPhone
   * converte a HEIC em JPEG ao enviar). O filtro é só para a pessoa: o servidor confere o arquivo de novo.
   */
  accept?: string | undefined;
  /** Largura dividida pela altura do quadro. Padrão: 1. */
  ratio?: number | undefined;
  /**
   * Os mesmos do Attachment. uploading: a barra sobre a foto e os botões parados; error: a borda vermelha, a mensagem
   * (`error`, ou a padrão) e, com onRetry, "Tentar de novo". Padrão: done ("idle", o nome antigo, vale o mesmo).
   */
  status?: "done" | "uploading" | "error" | "idle" | undefined;
  /** Com status uploading: de 0 a 100. */
  progress?: number | undefined;
  /** Com status error: mostra o "Tentar de novo". */
  onRetry?: (() => void) | undefined;
  /** Só mostra a foto, sem escolher, trocar nem remover. */
  readOnly?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Texto alternativo da foto. Padrão: o rótulo, quando é texto. */
  alt?: string | undefined;
}

/**
 * Uma foto (não uma galeria): o quadro tracejado com "+ Foto" abre a escolha de arquivo; no computador, também aceita
 * arrastar e colar (Ctrl/Cmd + V com o foco num dos botões dele). Com foto: a imagem inteira no quadro, Trocar e Remover.
 */
export function ImageInput(props: ImageInputProps) {
  const messages = useMessages();
  const { locale } = useCountifyTheme();
  const {
    label, description, help, helpLabel, error, withAsterisk, value, onChange, onReject, accept = "image/jpeg,image/png,image/webp", ratio = 1,
    status = "done", progress = 0, onRetry, readOnly, disabled, alt, id, className, style, classNames, styles, ...rest
  } = useComponentProps("ImageInput", {}, props);
  const getStyles = useStyles("ImageInput", classes, { classNames, styles });
  const base = useId(id);
  const enviando = status === "uploading";
  const parado = disabled || readOnly || enviando;
  const erro = hasContent(error) ? error : status === "error" ? messages.uploadFailed : undefined;
  const descrito = [hasContent(description) && `${base}-description`, hasContent(erro) && `${base}-error`].filter(Boolean).join(" ") || undefined;
  const nome = typeof label === "string" ? label : messages.addPhoto;
  // o botão com o foco some (Remover, a primeira foto que chega): o foco passa ao que fica no lugar dele
  const focarDepois = useRef(false);
  const adicionar = useRef<HTMLButtonElement>(null);
  const trocar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const alvo = value ? trocar.current : adicionar.current;
    const ativo = document.activeElement;
    if (!focarDepois.current || !alvo) return;
    if (!ativo || ativo === document.body) alvo.focus();
    // enviando, o foco ainda está num botão daqui: espera a foto chegar
    else if (enviando && alvo.closest("[data-status]")?.contains(ativo)) return;
    focarDepois.current = false;
  }, [value, enviando]);
  // o que chega escolhido, solto ou colado passa pelo mesmo filtro
  const receber = (arquivos: File[]) => {
    const arquivo = arquivos.find((f) => matchesAccept(f, accept.split(",")));
    const recusado = arquivo ? undefined : arquivos[0];
    if (recusado) onReject?.(recusado);
    if (!arquivo) return false;
    focarDepois.current = true;
    onChange(arquivo);
    return true;
  };
  const { over, dropProps } = useFileDrop({ check: (d) => d.types.includes("Files") || null, onDrop: receber, disabled: parado });
  // enviando, os botões ficam parados mas com o foco (aria-disabled): o disabled de verdade jogaria o foco na página
  const acao = (fazer: () => void) => (enviando ? { "aria-disabled": true, onClick: undefined } : { onClick: fazer });
  return (
    <InputWrapper
      id={base}
      label={label}
      description={description}
      help={help}
      helpLabel={helpLabel}
      error={erro}
      withAsterisk={withAsterisk}
      className={className}
      style={style}
      classNames={classNames}
      styles={styles}
    >
      <FileButton accept={accept} disabled={parado} onChange={(f) => f && receber([f])}>
        {({ onClick }) => (
          <div
            role="group"
            aria-labelledby={hasContent(label) ? `${base}-label` : undefined}
            aria-describedby={descrito}
            {...rest}
            data-status={status}
            data-empty={!value || undefined}
            data-error={hasContent(erro) || undefined}
            data-dragging={over ?? undefined}
            data-disabled={disabled || undefined}
            {...dropProps}
            onPaste={(e: ClipboardEvent<HTMLDivElement>) => {
              if (!parado && receber(Array.from(e.clipboardData.files))) e.preventDefault();
            }}
            {...getStyles("group")}
          >
            <div {...getStyles("box", { "--image-input-ratio": ratio })}>
              {value ? (
                <Image src={value} alt={alt ?? (typeof label === "string" ? label : "")} fit="contain" {...getStyles("image")} />
              ) : readOnly ? (
                <Icon name="camera" />
              ) : (
                // o rótulo do campo aponta para ele: é o nome dele no leitor de tela
                <UnstyledButton ref={adicionar} id={base} disabled={disabled} {...acao(onClick)} {...getStyles("add")}>
                  <Icon name="plus" size="sm" />
                  {messages.addPhoto}
                </UnstyledButton>
              )}
              {enviando && <Progress value={progress} aria-label={messages.uploading(formatPercent(progress, locale))} {...getStyles("progress")} />}
            </div>
            {!readOnly && (value || (status === "error" && onRetry)) && (
              <div {...getStyles("actions")}>
                {status === "error" && onRetry && (
                  <Button
                    variant="subtle"
                    size="sm"
                    disabled={disabled}
                    onClick={() => {
                      focarDepois.current = true;
                      onRetry();
                    }}
                  >
                    {messages.retry}
                  </Button>
                )}
                {value && (
                  <>
                    <Button ref={trocar} variant="subtle" size="sm" aria-label={messages.replace(nome)} disabled={disabled} {...acao(onClick)}>
                      {messages.replaceImage}
                    </Button>
                    <Button
                      variant="subtle"
                      color="down"
                      size="sm"
                      aria-label={messages.remove(nome)}
                      disabled={disabled}
                      {...acao(() => {
                        focarDepois.current = true;
                        onChange(null);
                      })}
                    >
                      {messages.removeImage}
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </FileButton>
    </InputWrapper>
  );
}
