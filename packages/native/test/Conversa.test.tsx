import { colors, radius } from "@countify-oficial/tokens";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Bubble, ChatComposer, Message, MessageScroller, Trace } from "../src";

const l = colors.light;

describe("Conversa com o assistente (React Native)", () => {
  it("Message e Bubble: o leitor de tela ouve quem falou, a hora e o texto; a pessoa na cor do botão; erro com Tentar de novo", async () => {
    const tentar = jest.fn();
    await render(
      <MessageScroller busy testID="log">
        <Message author="Você" time="14:32" side="end">
          <Bubble time="14:32" error onRetry={tentar}>Quais lojas?</Bubble>
        </Message>
        <Message author="Assistente" time="14:32" header="Assistente">
          <Bubble>Três lojas ficaram abaixo.</Bubble>
        </Message>
      </MessageScroller>,
    );
    expect(screen.getByLabelText("Você, 14:32, Quais lojas?, 14:32")).toHaveStyle({ backgroundColor: l.button });
    expect(screen.getByLabelText("Assistente, 14:32, Três lojas ficaram abaixo.")).toHaveStyle({ backgroundColor: l.card });
    expect(screen.getByText("Não enviada")).toHaveStyle({ color: l.down });
    await fireEvent.press(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(tentar).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("log").props).toMatchObject({ accessibilityState: { busy: true } });
  });

  it("Trace: resumo que abre e fecha (expanded) e o estado de cada passo em texto", async () => {
    await render(
      <Trace steps={[{ title: "Consultou as vendas", status: "done", detail: "12 lojas" }, { title: "Comparando", status: "running" }]} />,
    );
    const botao = screen.getByRole("button", { name: "Pensando…" });
    expect(botao.props).toMatchObject({ accessibilityState: { expanded: true } });
    expect(screen.getByRole("image", { name: "feito" })).toBeOnTheScreen();
    expect(screen.getByRole("image", { name: "em andamento" })).toBeOnTheScreen();
    await fireEvent.press(botao);
    expect(screen.getByRole("button", { name: "Pensando…" }).props).toMatchObject({ accessibilityState: { expanded: false } });
  });

  it("Trace sem passos não aparece; Bubble da Message agrupada sem a ponta, nos dois lados", async () => {
    await render(
      <>
        <Trace steps={[]} testID="vazio" />
        <Message author="Você" side="end"><Bubble>Primeira</Bubble></Message>
        <Message author="Você" side="end" grouped><Bubble>Segunda</Bubble></Message>
        <Message author="Assistente"><Bubble>Resposta</Bubble></Message>
        <Message author="Assistente" grouped><Bubble>Continua</Bubble></Message>
      </>,
    );
    expect(screen.queryByTestId("vazio")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByLabelText("Você, Primeira")).toHaveStyle({ borderBottomRightRadius: radius.xs });
    expect(screen.getByLabelText("Você, Segunda")).not.toHaveStyle({ borderBottomRightRadius: radius.xs });
    expect(screen.getByLabelText("Assistente, Resposta")).toHaveStyle({ borderBottomLeftRadius: radius.xs });
    expect(screen.getByLabelText("Assistente, Continua")).not.toHaveStyle({ borderBottomLeftRadius: radius.xs });
  });

  it("ChatComposer: enviar desativado vazio, envia e limpa; com loading e onStop vira Parar", async () => {
    const enviar = jest.fn();
    const parar = jest.fn();
    const { rerender } = await render(<ChatComposer onSubmit={enviar} onAttach={() => undefined} />);
    const caixa = screen.getByLabelText("Pergunte sobre vendas, estoque ou notas…");
    expect(screen.getByRole("button", { name: "Enviar" })).toBeDisabled();
    await fireEvent.changeText(caixa, "Quais lojas?");
    await fireEvent.press(screen.getByRole("button", { name: "Enviar" }));
    expect(enviar).toHaveBeenCalledWith("Quais lojas?");
    expect(caixa.props.value).toBe("");
    expect(screen.getByRole("button", { name: "Anexar" })).toBeOnTheScreen();
    await rerender(<ChatComposer onSubmit={enviar} loading onStop={parar} />);
    await fireEvent.press(screen.getByRole("button", { name: "Parar" }));
    expect(parar).toHaveBeenCalledTimes(1);
  });
});
