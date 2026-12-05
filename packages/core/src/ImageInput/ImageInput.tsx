import { useFileDrop, useId } from "@countify-oficial/hooks";
import { formatPercent, hasContent, matchesAccept, useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { useEffect, useRef, useState, type ClipboardEvent, type ComponentPropsWithRef } from "react";
import { Button } from "../Button/Button";
import { FileButton } from "../FileButton/FileButton";
import { Icon } from "../Icon/Icon";
import { Image } from "../Image/Image";
import { InputWrapper, type InputWrapperOwnProps } from "../Input/Input";
import { Modal } from "../Modal/Modal";
import { Progress } from "../Progress/Progress";
import { useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import classes from "./ImageInput.module.css";

export interface ImageInputProps
  extends Omit<InputWrapperOwnProps, "id" | "children" | "classNames" | "styles">,
    // como no InputBase: root é a div de fora (com o rótulo); group, a do quadro e dos botões.
    // Com compact: root é a div da miniatura (thumb) e viewer, o corpo da janela com a foto grande
    StylesApiProps<"root" | "label" | "required" | "description" | "error" | "group" | "box" | "add" | "image" | "progress" | "actions" | "thumb" | "viewer">,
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
  /**
   * Só a miniatura (56 px, ou `--image-input-compact-size`), como a da ficha ao lado do título: sem foto, o clique
   * escolhe o arquivo; com foto, abre a foto grande numa janela (Modal) com Trocar e Remover. O rótulo não aparece:
   * é o nome da miniatura (e o título da janela); a descrição e o erro aparecem na janela. Arrastar e colar valem igual.
   */
  compact?: boolean | undefined;
  /** Com compact: o lado da miniatura em px. 72 fecha com a altura do rótulo mais o campo, para ficar ao lado de um campo. Padrão: 56. */
  compactSize?: number | undefined;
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
    status = "done", progress = 0, onRetry, readOnly, disabled, alt, compact, compactSize, id, className, style, classNames, styles, ...rest
  } = useComponentProps("ImageInput", {}, props);
  // className e style vão ao InputWrapper; com compact, à raiz daqui (a miniatura)
  const getStyles = useStyles("ImageInput", classes, { className, style, classNames, styles });
  const [aberto, setAberto] = useState(false);
  const base = useId(id);
  const enviando = status === "uploading";
  const parado = disabled || readOnly || enviando;
  const erro = hasContent(error) ? error : status === "error" ? messages.uploadFailed : undefined;
  const descrito = [hasContent(description) && `${base}-description`, hasContent(erro) && `${base}-error`].filter(Boolean).join(" ") || undefined;
  // sem rótulo de texto, o aria-label (a foto grande do compact) ou "Foto"
  const nome = typeof label === "string" ? label : (rest["aria-label"] ?? messages.addPhoto);
  // o botão com o foco some (Remover, a primeira foto que chega): o foco passa ao que fica no lugar dele
  const focarDepois = useRef(false);
  const adicionar = useRef<HTMLButtonElement>(null);
  const trocar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // com compact, a miniatura é um botão só, o mesmo com e sem foto
    const alvo = value && !compact ? trocar.current : adicionar.current;
    const ativo = document.activeElement;
    if (!focarDepois.current || !alvo) return;
    if (!ativo || ativo === document.body) alvo.focus();
    // enviando, o foco ainda está num botão daqui: espera a foto chegar
    else if (enviando && alvo.closest("[data-status]")?.contains(ativo)) return;
    focarDepois.current = false;
  }, [value, enviando, compact]);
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
  const aoColar = (e: ClipboardEvent<HTMLDivElement>) => {
    if (!parado && receber(Array.from(e.clipboardData.files))) e.preventDefault();
  };
  const barra = enviando && <Progress value={progress} aria-label={messages.uploading(formatPercent(progress, locale))} {...getStyles("progress")} />;
  const estado = { "data-status": status, "data-empty": !value || undefined, "data-error": hasContent(erro) || undefined, "data-dragging": over ?? undefined, "data-disabled": disabled || undefined };

  if (compact) {
    const viewer = getStyles("viewer");
    return (
      <>
        <div {...rest} {...estado} {...dropProps} onPaste={aoColar} {...getStyles("root", { "--image-input-compact-size": compactSize === undefined ? undefined : `${compactSize}px` })}>
          <FileButton accept={accept} disabled={parado} onChange={(f) => f && receber([f])}>
            {({ onClick }) =>
              readOnly && !value ? (
                <div {...getStyles("thumb")}>
                  <Icon name="camera" size="sm" />
                </div>
              ) : (
                <UnstyledButton
                  ref={adicionar}
                  aria-label={value ? messages.viewImage(nome) : nome}
                  aria-describedby={descrito}
                  disabled={disabled}
                  {...acao(value ? () => setAberto(true) : onClick)}
                  {...getStyles("thumb")}
                >
                  {value ? <Image src={value} alt="" fit="cover" {...getStyles("image")} /> : <Icon name="plus" size="sm" />}
                </UnstyledButton>
              )
            }
          </FileButton>
          {barra}
          {hasContent(description) && <VisuallyHidden id={`${base}-description`}>{description}</VisuallyHidden>}
          {hasContent(erro) && (
            <VisuallyHidden component="p" id={`${base}-error`} role="alert">
              {erro}
            </VisuallyHidden>
          )}
        </div>
        {/* fora da raiz: o que se solta ou cola na janela sobe pelo portal e entraria duas vezes */}
        <Modal opened={aberto} onClose={() => setAberto(false)} title={hasContent(label) ? label : nome} classNames={{ body: viewer.className ?? "" }} styles={{ body: viewer.style }}>
          {/* a mesma foto, sem o rótulo repetido: o título da janela já diz qual é */}
          <ImageInput
            aria-label={nome}
            description={description}
            error={error}
            value={value}
            onChange={onChange}
            onReject={onReject}
            accept={accept}
            ratio={ratio}
            status={status}
            progress={progress}
            onRetry={onRetry}
            readOnly={readOnly}
            disabled={disabled}
            alt={alt ?? nome}
          />
        </Modal>
      </>
    );
  }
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
            {...estado}
            {...dropProps}
            onPaste={aoColar}
            {...getStyles("group")}
          >
            <div {...getStyles("box", { "--image-input-ratio": ratio })}>
              {value ? (
                <Image src={value} alt={alt ?? (typeof label === "string" ? label : "")} fit="contain" {...getStyles("image")} />
              ) : readOnly ? (
                <Icon name="camera" />
              ) : (
                // o rótulo do campo aponta para ele: é o nome dele no leitor de tela
                <UnstyledButton ref={adicionar} id={base} aria-label={hasContent(label) ? undefined : nome} disabled={disabled} {...acao(onClick)} {...getStyles("add")}>
                  <Icon name="plus" size="sm" />
                  {messages.addPhoto}
                </UnstyledButton>
              )}
              {barra}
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
