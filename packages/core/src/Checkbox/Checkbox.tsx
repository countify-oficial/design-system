import { useControllableState, useId } from "@countify-oficial/hooks";
import { hasContent, useComponentProps } from "@countify-oficial/provider";
import type { Size } from "@countify-oficial/tokens";
import { createContext, useContext, useEffect, type ChangeEvent, type ComponentPropsWithRef, type ReactNode } from "react";
import { ChoiceGroup, type ChoiceGroupOwnProps } from "../ChoiceGroup/ChoiceGroup";
import { soLeitura } from "../readOnlyChoice";
import { useStyles, type StylesApiProps } from "../styles";
import { LabelWithHelp } from "../HelpTip/HelpTip";
import classes from "./Checkbox.module.css";

export interface CheckboxProps
  extends StylesApiProps<"root" | "input" | "body" | "label" | "description" | "error">, Omit<ComponentPropsWithRef<"input">, "className" | "style" | "size" | "type"> {
  label?: ReactNode;
  description?: ReactNode;
  /** Para que serve: fica no "i" ao lado do rótulo, e não na tela. */
  help?: ReactNode;
  /** Nome do "i" para o leitor de tela. Padrão: "Ajuda" do provider e o rótulo, quando o rótulo é texto. */
  helpLabel?: string | undefined;
  error?: ReactNode;
  /** Meio marcado (o "Selecionar todos" com só alguns). */
  indeterminate?: boolean | undefined;
  /** Só leitura: mostra a marca e recebe o foco, sem mudar. Para quem pode ver e não pode alterar. */
  readOnly?: boolean | undefined;
  /** Lado da caixa, o dos ícones: xs 16, sm 18, md 22, lg 28, xl 32. Padrão: xs (16): o 22 do mockup ficou grosseiro na tela (dono, 11/12/2026). */
  size?: Size | undefined;
  /** Rótulo à direita (padrão) ou à esquerda, com a caixa no fim da linha. */
  labelPosition?: "right" | "left" | undefined;
}

interface Grupo {
  valor: string[];
  alternar: (v: string) => void;
}
const GrupoDeCaixas = createContext<Grupo | null>(null);

/** Caixa de marcar com rótulo. Dentro de Checkbox.Group, marca pelo value. */
export function CheckboxItem(props: CheckboxProps) {
  const grupo = useContext(GrupoDeCaixas);
  const { label, description, help, helpLabel, error, indeterminate, size = "xs", labelPosition = "right", id, checked, onChange, value, disabled, readOnly, className, style, classNames, styles, ...rest } =
    useComponentProps("Checkbox", {}, props);
  const getStyles = useStyles("Checkbox", classes, { className, style, classNames, styles });
  const campo = useId(id);
  // indeterminate não é atributo do HTML: só pela propriedade do elemento
  useEffect(() => {
    const el = document.getElementById(campo);
    if (el instanceof HTMLInputElement) el.indeterminate = !!indeterminate;
  }, [campo, indeterminate]);
  const doGrupo = grupo && value !== undefined ? { checked: grupo.valor.includes(String(value)), onChange: (e: ChangeEvent<HTMLInputElement>) => { grupo.alternar(String(value)); onChange?.(e); } } : { checked, onChange };
  return (
    <div data-label-position={labelPosition} data-disabled={disabled || undefined} data-readonly={readOnly || undefined} {...getStyles("root", { "--check-size": `var(--cf-icon-size-${size})` })}>
      <input
        id={campo}
        type="checkbox"
        value={value}
        disabled={disabled}
        aria-invalid={!!error || undefined}
        aria-describedby={[hasContent(description) && `${campo}-description`, hasContent(error) && `${campo}-error`].filter(Boolean).join(" ") || undefined}
        {...rest}
        {...doGrupo}
        aria-readonly={readOnly || undefined}
        {...soLeitura(readOnly)}
        {...getStyles("input")}
      />
      {(hasContent(label) || hasContent(description) || hasContent(error)) && (
        <div {...getStyles("body")}>
          {hasContent(label) && (
            <LabelWithHelp help={help} helpLabel={helpLabel} label={label}>
              <label htmlFor={campo} {...getStyles("label")}>{label}</label>
            </LabelWithHelp>
          )}
          {hasContent(description) && <span id={`${campo}-description`} {...getStyles("description")}>{description}</span>}
          {hasContent(error) && <span id={`${campo}-error`} {...getStyles("error")}>{error}</span>}
        </div>
      )}
    </div>
  );
}

export type CheckboxGroupProps = ChoiceGroupOwnProps &
  Omit<ComponentPropsWithRef<"div">, keyof ChoiceGroupOwnProps | "className" | "style" | "onChange" | "defaultValue" | "role"> & {
    /** Os values marcados (controlado). */
    value?: string[] | undefined;
    defaultValue?: string[] | undefined;
    onChange?: ((value: string[]) => void) | undefined;
  };

/** Grupo de caixas: guarda a lista dos marcados. */
export function CheckboxGroup(props: CheckboxGroupProps) {
  const { value, defaultValue, onChange, ...rest } = useComponentProps("CheckboxGroup", {}, props);
  const [valor, setValor] = useControllableState<string[]>({ value, defaultValue: defaultValue ?? [], onChange });
  const alternar = (v: string) => setValor(valor.includes(v) ? valor.filter((x) => x !== v) : [...valor, v]);
  return (
    <GrupoDeCaixas value={{ valor, alternar }}>
      <ChoiceGroup name="CheckboxGroup" role="group" {...rest} />
    </GrupoDeCaixas>
  );
}

/** Caixa de marcar. Checkbox.Group agrupa e guarda os marcados. */
export const Checkbox = Object.assign(CheckboxItem, { Group: CheckboxGroup });
