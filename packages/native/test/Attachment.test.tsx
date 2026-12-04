import { colors } from "@countify-oficial/tokens";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Attachment, FileIcon } from "../src";

const l = colors.light;

describe("FileIcon e Attachment (React Native)", () => {
  it("FileIcon: decorativo por padrão; extensão em maiúsculas na cor do tipo; altura pelo size; com label vira imagem; sm sem a extensão", async () => {
    await render(<><FileIcon testID="a" name="NFe-48392.xml" /><FileIcon testID="b" name="DANFE.pdf" size="lg" label="Arquivo PDF" /><FileIcon testID="c" name="itens.xlsx" size="sm" /></>);
    expect(screen.queryByText("XLSX", { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId("c", { includeHiddenElements: true })).toHaveStyle({ height: 32 });
    expect(screen.queryByText("XML")).toBeNull();
    expect(screen.getByText("XML", { includeHiddenElements: true })).toHaveStyle({ color: l.accent });
    expect(screen.getByTestId("a", { includeHiddenElements: true })).toHaveStyle({ height: 40 });
    expect(screen.getByRole("image", { name: "Arquivo PDF" })).toHaveStyle({ height: 48 });
    expect(screen.getByText("PDF")).toHaveStyle({ color: l.down });
  });

  it("Attachment: tamanho em pt-BR, enviando com a barra, erro avisado e botões com o nome do arquivo", async () => {
    const tirar = jest.fn();
    const cancelar = jest.fn();
    const abrir = jest.fn();
    await render(
      <Attachment.Group accessibilityLabel="Anexos da nota">
        <Attachment name="NFe-48392.xml" size={18 * 1024} description="Validado na SEFAZ" onOpen={abrir} onRemove={tirar} />
        <Attachment name="DANFE-48392.pdf" size={212 * 1024} status="uploading" progress={60} onCancel={cancelar} />
        <Attachment name="foto-da-avaria.jpg" size={14.2 * 1024 * 1024} status="error" error="Acima do limite de 10 MB" />
      </Attachment.Group>,
    );
    // a situação em linha própria, sem o "·" pendurado depois do tamanho
    expect(screen.getByText("18 KB")).toBeOnTheScreen();
    expect(screen.getByText("Validado na SEFAZ")).toHaveStyle({ fontSize: 13, color: l.text2 });
    expect(screen.queryByText("·")).toBeNull();
    expect(screen.getByText("212 KB · enviando, 60%")).toBeOnTheScreen();
    expect(screen.getByRole("progressbar", { name: "DANFE-48392.pdf" }).props).toMatchObject({ accessibilityValue: { now: 60 } });
    expect(screen.getByRole("alert")).toHaveStyle({ color: l.down });
    expect(screen.getByText("14,2 MB")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "NFe-48392.xml" }));
    await fireEvent.press(screen.getByRole("button", { name: "Remover NFe-48392.xml" }));
    await fireEvent.press(screen.getByRole("button", { name: "Cancelar o envio de DANFE-48392.pdf" }));
    expect([abrir.mock.calls.length, tirar.mock.calls.length, cancelar.mock.calls.length]).toEqual([1, 1, 1]);
  });
});
