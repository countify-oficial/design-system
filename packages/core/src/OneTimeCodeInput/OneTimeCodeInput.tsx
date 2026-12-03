import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { useState } from "react";
import { TextInput, type TextInputProps } from "../TextInput/TextInput";

export type OneTimeCodeInputProps = Omit<TextInputProps, "value" | "defaultValue" | "onChange"> & {
  /** Quantos algarismos. Padrão: 6. */
  length?: number | undefined;
  /** A cada mudança, só os algarismos. */
  onChange?: ((code: string) => void) | undefined;
  /** Quando o último algarismo entra (digitado, colado ou preenchido pelo celular). */
  onComplete?: ((code: string) => void) | undefined;
};

/**
 * O código de um aplicativo autenticador ou de um SMS: um campo só, para colar, preencher sozinho (one-time-code) e ler
 * sem tropeço. Aceita "123 456". Para limpar depois de um erro, troque a key.
 */
export function OneTimeCodeInput(props: OneTimeCodeInputProps) {
  const messages = useMessages();
  const { length = 6, onChange, onComplete, label = messages.oneTimeCode, ...rest } = useComponentProps("OneTimeCodeInput", {}, props);
  const [valor, setValor] = useState("");
  return (
    <TextInput
      label={label}
      inputMode="numeric"
      autoComplete="one-time-code"
      {...rest}
      value={valor}
      onChange={(e) => {
        const novo = e.currentTarget.value.replace(/\D/g, "").slice(0, length);
        setValor(novo);
        onChange?.(novo);
        if (novo.length === length && novo !== valor) onComplete?.(novo);
      }}
    />
  );
}
