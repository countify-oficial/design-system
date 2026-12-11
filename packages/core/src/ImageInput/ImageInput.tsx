import { useId } from "@countify-oficial/hooks";
import { formatNumber, hasContent, matchesAccept, useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { useState, type ClipboardEvent, type ComponentPropsWithRef, type DragEvent } from "react";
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
    StylesApiProps<"root" | "box" | "add" | "image" | "progress" | "actions">,
    Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children" | "onChange" | "defaultValue"> {
  /** O endereço da foto (URL ou blob:); null: sem foto. */
  value: string | null;
  /** O arquivo escolhido, solto ou colado (já filtrado por `accept`); null: Remover. O app envia e devolve o `value`. */
  onChange: (file: File | null) => void;
  /** Tipos aceitos. Sem `capture`: no celular, a escolha oferece a câmera e a galeria. Padrão: JPEG, PNG, WebP e HEIC. */
  accept?: string | undefined;
  /** Largura dividida pela altura do quadro. Padrão: 1. */
  ratio?: number | undefined;
  /** uploading: a barra sobre a foto e os botões parados; error: a borda vermelha e, com onRetry, "Tentar de novo". Padrão: idle. */
  status?: "idle" | "uploading" | "error" | undefined;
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
 * arrastar e colar (Ctrl/Cmd + V com o foco nele). Com foto: a imagem inteira no quadro, Trocar e Remover.
 */
export function ImageInput(props: ImageInputProps) {
  const messages = useMessages();
  const { locale } = useCountifyTheme();
  const {
    label, description, help, helpLabel, error, withAsterisk, value, onChange, accept = "image/jpeg,image/png,image/webp,image/heic", ratio = 1,
    status = "idle", progress = 0, onRetry, readOnly, disabled, alt, id, className, style, classNames, styles, ...rest
  } = useComponentProps("ImageInput", {}, props);
  const getStyles = useStyles("ImageInput", classes, { classNames, styles });
  const base = useId(id);
  const [arrastando, setArrastando] = useState(false);
  const parado = disabled || readOnly || status === "uploading";
  const descrito = [hasContent(description) && `${base}-description`, hasContent(error) && `${base}-error`].filter(Boolean).join(" ") || undefined;
  // o que chega solto ou colado passa pelo mesmo filtro da janela de arquivos
  const receber = (arquivos: FileList) => {
    const arquivo = Array.from(arquivos).find((f) => matchesAccept(f, accept.split(",")));
    if (arquivo) onChange(arquivo);
    return !!arquivo;
  };
  const comArquivo = (e: DragEvent) => !parado && Array.from(e.dataTransfer.types).includes("Files");
  const pct = formatNumber(Math.min(100, Math.max(0, progress)) / 100, { locale, format: { style: "percent", maximumFractionDigits: 0 } });
  return (
    <InputWrapper id={base} label={label} description={description} help={help} helpLabel={helpLabel} error={error} withAsterisk={withAsterisk} className={className} style={style}>
      <FileButton accept={accept} disabled={parado} onChange={(f) => f && onChange(f)}>
        {({ onClick }) => (
          <div
            role="group"
            aria-labelledby={hasContent(label) ? `${base}-label` : undefined}
            aria-describedby={descrito}
            {...rest}
            data-status={status}
            data-error={error || status === "error" || undefined}
            data-dragging={arrastando || undefined}
            data-disabled={disabled || undefined}
            onDragOver={(e) => {
              if (!comArquivo(e)) return;
              e.preventDefault();
              setArrastando(true);
            }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e) => {
              setArrastando(false);
              if (!comArquivo(e)) return;
              e.preventDefault();
              receber(e.dataTransfer.files);
            }}
            onPaste={(e: ClipboardEvent<HTMLDivElement>) => {
              if (!parado && receber(e.clipboardData.files)) e.preventDefault();
            }}
            {...getStyles("root")}
          >
            <div {...getStyles("box", { "--image-input-ratio": ratio })}>
              {value ? (
                <Image src={value} alt={alt ?? (typeof label === "string" ? label : "")} fit="contain" {...getStyles("image")} />
              ) : readOnly ? (
                <Icon name="camera" />
              ) : (
                // o rótulo do campo aponta para ele: é o nome dele no leitor de tela
                <UnstyledButton id={base} disabled={disabled} onClick={onClick} {...getStyles("add")}>
                  <Icon name="plus" size="sm" />
                  {messages.addPhoto}
                </UnstyledButton>
              )}
              {status === "uploading" && <Progress value={progress} aria-label={messages.uploading(pct)} {...getStyles("progress")} />}
            </div>
            {!readOnly && (value || (status === "error" && onRetry)) && (
              <div {...getStyles("actions")}>
                {status === "error" && onRetry && (
                  <Button variant="subtle" size="sm" disabled={disabled} onClick={onRetry}>
                    {messages.retry}
                  </Button>
                )}
                {value && (
                  <>
                    <Button variant="subtle" size="sm" disabled={parado} onClick={onClick}>
                      {messages.replaceImage}
                    </Button>
                    <Button variant="subtle" color="down" size="sm" disabled={parado} onClick={() => onChange(null)}>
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
