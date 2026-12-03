import { OneTimeCodeInput, Text } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const meta = { title: "Campos/OneTimeCodeInput", component: OneTimeCodeInput } satisfies Meta<typeof OneTimeCodeInput>;
export default meta;
type Story = StoryObj<typeof meta>;

function Exemplo() {
  const [enviado, setEnviado] = useState<string>();
  return (
    <>
      <OneTimeCodeInput label="Código do aplicativo autenticador" variant="outline" onComplete={setEnviado} />
      <Text size="sm" color="text2">{enviado ? `Enviado: ${enviado}` : "Cole \"123 456\" ou digite os 6 algarismos."}</Text>
    </>
  );
}
export const Padrao: Story = { name: "Um campo só; envia no sexto algarismo", render: () => <Exemplo /> };
