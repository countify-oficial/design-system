import { fireEvent, render, screen } from "@testing-library/react-native";
import { Calendar, DateInput, DatePicker, TimeInput } from "../src/index.native";

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ["setTimeout", "setInterval", "setImmediate", "nextTick", "queueMicrotask", "requestAnimationFrame", "cancelAnimationFrame", "clearTimeout", "clearInterval", "clearImmediate"] });
  jest.setSystemTime(new Date(2026, 10, 11, 9, 0));
});
afterEach(() => jest.useRealTimers());

const dia = (n: number) => screen.getByRole("button", { name: new RegExp(`, ${String(n)} de novembro de 2026`) });

describe("datas (React Native)", () => {
  it("Calendar: hoje, futuros bloqueados, período", async () => {
    const aoMudar = jest.fn();
    await render(<Calendar type="range" maxDate={new Date()} onChange={aoMudar} />);
    expect(screen.getByText("Novembro de 2026")).toBeOnTheScreen();
    expect(dia(12)).toBeDisabled();
    expect(screen.getByRole("button", { name: "Próximo mês" })).toBeDisabled();
    await fireEvent.press(dia(3));
    await fireEvent.press(dia(9));
    expect(aoMudar).toHaveBeenLastCalledWith([new Date(2026, 10, 3), new Date(2026, 10, 9)]);
    expect(dia(5)).toBeSelected();
  });

  it("Calendar: o título mostra os meses e os anos; escolher desce", async () => {
    await render(<Calendar minDate={new Date(2019, 4, 10)} maxDate={new Date()} defaultValue={new Date(2026, 10, 3)} />);
    await fireEvent.press(screen.getByRole("button", { name: "Novembro de 2026, Escolher o mês" }));
    expect(screen.getByRole("button", { name: "nov (novembro de 2026)" })).toBeSelected();
    expect(screen.getByRole("button", { name: /dezembro de 2026/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Próximo ano" })).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "2026, Escolher o ano" }));
    expect(screen.getByText("2016 – 2027")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "2018" })).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "2019" }));
    expect(screen.getByRole("button", { name: /abril de 2019/ })).toBeDisabled();
    // o valor é de 2026: em 2019 nada fica preenchido
    expect(screen.getByRole("button", { name: /novembro de 2019/ })).not.toBeSelected();
    await fireEvent.press(screen.getByRole("button", { name: /junho de 2019/ }));
    expect(screen.getByText("Junho de 2019")).toBeOnTheScreen();
  });

  it("DatePicker: defaultLevel abre nos anos", async () => {
    await render(<DatePicker label="Nascimento" defaultLevel="decade" />);
    await fireEvent.press(screen.getByRole("button", { name: "Nascimento" }));
    await fireEvent.press(screen.getByRole("button", { name: "Anos anteriores" }));
    await fireEvent.press(screen.getByRole("button", { name: "2010" }));
    await fireEvent.press(screen.getByRole("button", { name: /março de 2010/ }));
    expect(screen.getByText("Março de 2010")).toBeOnTheScreen();
  });

  it("Calendar: o preenchimento é do valor; a grade tem a altura dos dias e a casa preenchida, 88 × 44", async () => {
    await render(<Calendar defaultLevel="decade" />);
    // sem valor: nada preenchido (2026 é só hoje)
    expect(screen.getByRole("button", { name: "2026" })).not.toBeSelected();
    await fireEvent.press(screen.getByRole("button", { name: "2026" }));
    // a mesma altura dos dias: a linha das iniciais (18), o vão (8), 6 semanas de 40 e os 5 vãos de 4
    const grade = screen.getByRole("button", { name: /janeiro de 2026/ }).parent?.parent;
    expect(grade).toHaveStyle({ height: 18 + 8 + 6 * 40 + 5 * 4 });
    const mar = screen.getByRole("button", { name: "mar (março de 2026)" });
    expect(mar).not.toBeSelected();
    // escolher o dia preenche o mês; o preenchimento é a caixa de dentro, não a casa inteira
    await fireEvent.press(mar);
    await fireEvent.press(screen.getByRole("button", { name: /, 10 de março de 2026/ }));
    await fireEvent.press(screen.getByRole("button", { name: /Escolher o mês/ }));
    const escolhido = screen.getByRole("button", { name: "mar (março de 2026)" });
    expect(escolhido).toBeSelected();
    expect(screen.getByRole("button", { name: "dez (dezembro de 2026)" })).not.toBeSelected();
    expect(screen.getByText("mar").parent).toHaveStyle({ width: 88, height: 44 });
    expect(escolhido).toHaveStyle({ flex: 1 });
  });

  it("Calendar: maxLevel=\"month\" desliga a troca", async () => {
    await render(<Calendar maxLevel="month" />);
    expect(screen.queryByRole("button", { name: /Escolher/ })).toBeNull();
  });

  it("DatePicker: o campo abre a folha; escolher fecha e mostra a data", async () => {
    const aoMudar = jest.fn();
    await render(<DatePicker label="Vale a partir de" onChange={aoMudar} />);
    await fireEvent.press(screen.getByRole("button", { name: "Vale a partir de" }));
    await fireEvent.press(dia(1));
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 10, 1));
    expect(screen.getByText("01/11/2026")).toBeOnTheScreen();
  });

  it("DatePicker: um maxDate no futuro não puxa o mês", async () => {
    await render(<DatePicker label="Até" maxDate={new Date(2027, 11, 31)} />);
    await fireEvent.press(screen.getByRole("button", { name: "Até" }));
    expect(screen.getByText("Novembro de 2026")).toBeOnTheScreen();
  });

  it("DatePicker de período: Aplicar", async () => {
    const aoMudar = jest.fn();
    await render(<DatePicker type="range" label="Período" onChange={aoMudar} />);
    await fireEvent.press(screen.getByRole("button", { name: "Período" }));
    await fireEvent.press(dia(2));
    await fireEvent.press(dia(8));
    await fireEvent.press(screen.getByRole("button", { name: "Aplicar" }));
    expect(aoMudar).toHaveBeenLastCalledWith([new Date(2026, 10, 2), new Date(2026, 10, 8)]);
  });

  it("DateInput e TimeInput com máscara", async () => {
    const dataMudou = jest.fn();
    const horaMudou = jest.fn();
    await render(
      <>
        <DateInput label="Dia" onChange={dataMudou} />
        <TimeInput label="Abre" onChange={horaMudou} />
      </>,
    );
    await fireEvent.changeText(screen.getByLabelText("Dia"), "15092026");
    expect(dataMudou).toHaveBeenLastCalledWith(new Date(2026, 8, 15));
    await fireEvent.changeText(screen.getByLabelText("Abre"), "1000");
    expect(horaMudou).toHaveBeenLastCalledWith("10:00");
  });

  it("DateInput: a data errada continua escrita, com erro", async () => {
    const aoMudar = jest.fn();
    await render(<DateInput label="Até" minDate={new Date(2026, 10, 12)} onChange={aoMudar} />);
    const campo = screen.getByLabelText("Até");
    await fireEvent.changeText(campo, "11112026");
    expect(screen.getByRole("alert")).toHaveTextContent("A partir de 12/11/2026");
    await fireEvent.changeText(campo, "311226");
    await fireEvent(campo, "blur");
    expect(campo.props["value"]).toBe("31/12/26");
    expect(screen.getByRole("alert")).toHaveTextContent("Use dd/mm/aaaa");
    await fireEvent.changeText(campo, "");
    expect(aoMudar).toHaveBeenLastCalledWith(null);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("TimeInput: a hora errada continua escrita, com erro, e chega ao app como está", async () => {
    const aoMudar = jest.fn();
    await render(<TimeInput label="Abre" defaultValue="10:00" onChange={aoMudar} />);
    const campo = screen.getByLabelText("Abre");
    await fireEvent.changeText(campo, "2599");
    await fireEvent(campo, "blur");
    expect(campo.props["value"]).toBe("25:99");
    expect(screen.getByRole("alert")).toHaveTextContent("Hora inválida");
    expect(aoMudar).toHaveBeenLastCalledWith("25:99");
    await fireEvent.changeText(campo, "143");
    expect(screen.queryByRole("alert")).toBeNull();
    await fireEvent(campo, "blur");
    expect(campo.props["value"]).toBe("14:3");
    expect(screen.getByRole("alert")).toHaveTextContent("Use hh:mm");
    await fireEvent.changeText(campo, "");
    expect(aoMudar).toHaveBeenLastCalledWith("");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
