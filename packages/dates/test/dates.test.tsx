import { render, screen, waitFor, within } from "@testing-library/react";
import { createRef, useState, type SubmitEvent } from "react";
import { configureAxe } from "jest-axe";
import { readFileSync } from "node:fs";
import userEvent from "@testing-library/user-event";
import { semViolacoes } from "@countify-oficial/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Calendar, DateInput, DatePicker, DateTimePicker, TimeInput, type DatesRange, type DateValue } from "../src";

// o "hoje" do mockup
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 10, 11, 9, 0));
});
afterEach(() => vi.useRealTimers());

// a regra do controle por voz (WCAG 2.5.3) fica de fora do axe padrão: aqui ela é ligada
const axeComNome = configureAxe({ rules: { region: { enabled: false }, "label-content-name-mismatch": { enabled: true } } });

const dia = (n: number) => screen.getByRole("gridcell", { name: new RegExp(`, ${String(n)} de novembro de 2026`) });

describe("Calendar", () => {
  it("mês, hoje, futuros bloqueados e o teclado", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(<Calendar maxDate={new Date()} onChange={aoMudar} />);
    expect(screen.getByRole("grid", { name: "Novembro de 2026" })).toBeTruthy();
    expect(dia(11).getAttribute("aria-label")).toContain("hoje");
    expect(dia(12).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: "Próximo mês" })).toHaveProperty("disabled", true);
    await user.click(dia(12));
    expect(aoMudar).not.toHaveBeenCalled();
    await user.click(dia(3));
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 10, 3));
    expect(dia(3).getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 10, 10));
    await user.keyboard("{PageUp}");
    expect(screen.getByRole("grid", { name: "Outubro de 2026" })).toBeTruthy();
    expect(document.activeElement?.getAttribute("aria-label")).toContain("10 de outubro");
    await semViolacoes(container);
  });

  it("período: o 1º começa, o 2º fecha; o meio fica marcado", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<Calendar type="range" onChange={aoMudar} />);
    await user.click(dia(3));
    await user.click(dia(9));
    expect(aoMudar).toHaveBeenLastCalledWith([new Date(2026, 10, 3), new Date(2026, 10, 9)]);
    expect(dia(5).getAttribute("data-range")).toBe("in");
    expect(dia(3).getAttribute("data-range")).toBe("start");
  });
});

describe("Calendar: pular para o mês e o ano", () => {
  it("título → meses → anos; escolher desce; limites apagam meses e anos", async () => {
    const user = userEvent.setup();
    const { container } = render(<Calendar minDate={new Date(2019, 4, 10)} maxDate={new Date()} defaultValue={new Date(2026, 10, 3)} />);
    await user.click(screen.getByRole("button", { name: "Novembro de 2026, Escolher o mês" }));
    expect(screen.getByRole("grid", { name: "2026" })).toBeTruthy();
    const nov = screen.getByRole("gridcell", { name: "nov (novembro de 2026)" });
    expect(nov.textContent).toBe("nov");
    expect(nov.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(nov);
    expect(screen.getByRole("gridcell", { name: /dezembro de 2026/ }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: "Próximo ano" })).toHaveProperty("disabled", true);
    await semViolacoes(container);
    await user.click(screen.getByRole("button", { name: "2026, Escolher o ano" }));
    expect(screen.getByRole("grid", { name: "2016 – 2027" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: "2018" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("gridcell", { name: "2027" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("button", { name: "Anos anteriores" })).toHaveProperty("disabled", true);
    // o ano não sobe mais: o título deixa de ser botão
    expect(screen.queryByRole("button", { name: /Escolher/ })).toBeNull();
    await semViolacoes(container);
    await user.click(screen.getByRole("gridcell", { name: "2019" }));
    expect(screen.getByRole("gridcell", { name: /abril de 2019/ }).getAttribute("aria-disabled")).toBe("true");
    // novembro de 2019 está dentro dos limites: o mês à vista fica com o foco, mas não preenchido (o valor é de 2026)
    const nov19 = screen.getByRole("gridcell", { name: /novembro de 2019/ });
    expect(nov19.getAttribute("tabindex")).toBe("0");
    expect(nov19.getAttribute("aria-selected")).toBe("false");
    await user.click(screen.getByRole("gridcell", { name: /junho de 2019/ }));
    expect(screen.getByRole("grid", { name: "Junho de 2019" })).toBeTruthy();
    expect(document.activeElement?.getAttribute("aria-label")).toContain("de junho de 2019");
  });

  it("teclado: setas, Home/End, PageUp, Enter e Esc", async () => {
    const user = userEvent.setup();
    const aoMudarMes = vi.fn();
    render(<Calendar onMonthChange={aoMudarMes} />);
    screen.getByRole("button", { name: /Escolher o mês/ }).focus();
    await user.keyboard("{Enter}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("nov (novembro de 2026)");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    // passou de dezembro: o ano à vista acompanha
    expect(document.activeElement?.getAttribute("aria-label")).toBe("jan (janeiro de 2027)");
    expect(screen.getByRole("grid", { name: "2027" })).toBeTruthy();
    await user.keyboard("{End}{ArrowUp}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("set (setembro de 2027)");
    await user.keyboard("{Home}{PageUp}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("jan (janeiro de 2026)");
    await user.keyboard("{Escape}");
    // Esc volta aos dias sem escolher
    expect(screen.getByRole("grid", { name: "Novembro de 2026" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Escolher o mês/ }));
    await user.keyboard("{ArrowDown}{Enter}");
    expect(screen.getByRole("grid", { name: "Fevereiro de 2027" })).toBeTruthy();
    expect(aoMudarMes).toHaveBeenLastCalledWith(new Date(2027, 1, 1));
  });

  it("defaultLevel, maxLevel e excludeDate", () => {
    const { unmount } = render(<Calendar defaultLevel="decade" excludeDate={(d) => d.getFullYear() === 2020} />);
    expect(screen.getByRole("grid", { name: "2016 – 2027" })).toBeTruthy();
    expect(screen.getByRole("gridcell", { name: "2020" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("gridcell", { name: "2021" }).getAttribute("aria-disabled")).toBeNull();
    unmount();
    render(<Calendar maxLevel="month" defaultLevel="year" />);
    expect(screen.getByRole("grid", { name: "Novembro de 2026" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Escolher/ })).toBeNull();
  });

  it("período: trocar de mês pela grade não perde o começo", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<Calendar type="range" onChange={aoMudar} />);
    await user.click(dia(28));
    await user.click(screen.getByRole("button", { name: /Escolher o mês/ }));
    await user.click(screen.getByRole("gridcell", { name: /dezembro de 2026/ }));
    await user.click(screen.getByRole("gridcell", { name: /, 5 de dezembro de 2026/ }));
    expect(aoMudar).toHaveBeenLastCalledWith([new Date(2026, 10, 28), new Date(2026, 11, 5)]);
  });

  it("o preenchimento é do valor, não do mês à vista; o mês à vista só leva o foco e hoje leva o anel", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Calendar defaultLevel="decade" />);
    // sem valor nenhum: nada preenchido; 2026 (hoje e à vista) com o anel e o foco
    expect(screen.queryAllByRole("gridcell", { selected: true })).toEqual([]);
    const ano = screen.getByRole("gridcell", { name: "2026" });
    expect(ano.getAttribute("data-today")).toBe("true");
    expect(ano.getAttribute("tabindex")).toBe("0");
    unmount();
    render(<Calendar defaultValue={new Date(2026, 11, 4)} defaultMonth={new Date(2019, 4, 1)} defaultLevel="year" />);
    // maio de 2019 está à vista, mas o valor é dezembro de 2026
    const mai = screen.getByRole("gridcell", { name: /maio de 2019/ });
    expect(mai.getAttribute("aria-selected")).toBe("false");
    expect(mai.getAttribute("tabindex")).toBe("0");
    expect(screen.queryAllByRole("gridcell", { selected: true })).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Próximo ano" }));
    for (let i = 0; i < 6; i++) await user.click(screen.getByRole("button", { name: "Próximo ano" }));
    expect(screen.getByRole("gridcell", { name: /dezembro de 2026/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("gridcell", { name: /maio de 2026/ }).getAttribute("aria-selected")).toBe("false");
  });

  it("período: o início e o fim ficam preenchidos", () => {
    render(<Calendar type="range" defaultValue={[new Date(2026, 2, 10), new Date(2026, 5, 2)]} defaultLevel="year" />);
    const escolhidos = screen.getAllByRole("gridcell", { selected: true }).map((x) => x.textContent);
    expect(escolhidos).toEqual(["mar", "jun"]);
  });

  it("o nome da casa começa pelo texto à vista (controle por voz) e o axe aceita", async () => {
    const { container } = render(<Calendar defaultLevel="year" />);
    const casas = within(screen.getByRole("grid", { name: "2026" })).getAllByRole("gridcell");
    expect(casas).toHaveLength(12);
    for (const casa of casas) expect(casa.getAttribute("aria-label")).toMatch(new RegExp(`^${casa.textContent} \\(`));
    expect((await axeComNome(container)).violations.map((v) => v.id)).toEqual([]);
  });

  it("teclado: pula as casas bloqueadas na direção da seta e para no limite", async () => {
    const user = userEvent.setup();
    // dezembro de 2026 e março de 2027 inteiros excluídos
    const fora = (d: Date) => (d.getFullYear() === 2026 && d.getMonth() === 11) || (d.getFullYear() === 2027 && d.getMonth() === 2);
    const { unmount } = render(<Calendar defaultLevel="year" excludeDate={fora} maxDate={new Date(2027, 11, 31)} />);
    screen.getByRole("gridcell", { name: /novembro de 2026/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("jan (janeiro de 2027)");
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("nov (novembro de 2026)");
    // End cai em dezembro (bloqueado) e volta para dentro da grade
    await user.keyboard("{End}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("nov (novembro de 2026)");
    // de dezembro de 2027 (o limite) a seta não sai do lugar
    await user.keyboard("{PageDown}{ArrowRight}{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("dez (dezembro de 2027)");
    // para cima, de 3 em 3: pula março de 2027 e dezembro de 2026 (os dois bloqueados) e chega a setembro de 2026
    await user.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("set (setembro de 2026)");
    unmount();
    // anos: o maxDate no fim de um ano bloqueado faz a seta parar no último livre
    render(<Calendar defaultLevel="decade" defaultValue={new Date(2025, 0, 1)} maxDate={new Date(2026, 11, 31)} excludeDate={(d) => d.getFullYear() === 2026} />);
    screen.getByRole("gridcell", { name: "2025" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("2025");
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("2024");
  });

  it("as grades de mês e de ano têm a altura da de dias (6 semanas) e o preenchimento não ocupa a coluna", () => {
    const css = readFileSync(`${import.meta.dirname}/../src/Calendar.module.css`, "utf8").replace(/\s+/g, " ");
    const semanas = (alvo: string) => `calc(var(--cf-font-size-xs) * var(--cf-line-height) + var(--cf-space-2) + 6 * var(${alvo}) + 5 * var(--cf-space-1))`;
    expect(css).toContain(`.levelGrid { display: grid; grid-template-rows: repeat(4, minmax(0, 1fr)); gap: var(--cf-space-1); height: ${semanas("--cf-calendar-day-size")}; }`);
    // no toque o dia é o alvo de 44: a grade acompanha
    expect(css).toContain(`.levelGrid { height: ${semanas("--cf-touch-target")}; }`);
    expect(css).toContain("width: min(100%, calc(2 * var(--cf-touch-target))); height: var(--cf-touch-target);");
    expect(css).toContain(".levelCell[data-selected] .levelValue {");
  });
});

describe("DatePicker", () => {
  it("um dia: escolher fecha e mostra 01/11/2026", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { baseElement } = render(<DatePicker label="Vale a partir de" onChange={aoMudar} />);
    const campo = screen.getByRole<HTMLInputElement>("combobox", { name: "Vale a partir de" });
    await user.click(campo);
    await semViolacoes(baseElement);
    await user.click(dia(1));
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 10, 1));
    expect(campo.value).toBe("01/11/2026");
  });

  it("período com atalhos: Aplicar só com o período completo", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const ontem: DatesRange = [new Date(2026, 10, 10), new Date(2026, 10, 10)];
    render(<DatePicker type="range" label="Período" maxDate={new Date()} presets={[{ label: "Ontem", value: ontem }]} onChange={aoMudar} />);
    const campo = screen.getByRole<HTMLInputElement>("combobox", { name: "Período" });
    await user.click(campo);
    await user.click(dia(2));
    expect(screen.getByRole("button", { name: "Aplicar" })).toHaveProperty("disabled", true);
    await user.click(dia(8));
    await user.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(aoMudar).toHaveBeenLastCalledWith([new Date(2026, 10, 2), new Date(2026, 10, 8)]);
    expect(campo.value).toBe("02/11 a 08/11/2026");
    await user.click(campo);
    await user.click(screen.getByRole("button", { name: "Ontem" }));
    expect(screen.getByRole("button", { name: "Ontem" }).getAttribute("aria-pressed")).toBe("true");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(campo.value).toBe("10/11/2026");
  });

  it("Esc nos meses volta aos dias sem fechar; nos dias, fecha", async () => {
    const user = userEvent.setup();
    render(<DatePicker label="Nascimento" defaultLevel="decade" />);
    await user.click(screen.getByRole("combobox", { name: "Nascimento" }));
    await user.click(screen.getByRole("button", { name: "Anos anteriores" }));
    await user.click(screen.getByRole("gridcell", { name: "2010" }));
    expect(screen.getByRole("grid", { name: "2010" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("grid", { name: "Novembro de 2010" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Nascimento", hidden: true }).getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
  });

  it("um maxDate no futuro não puxa o mês: abre no mês de hoje", async () => {
    const user = userEvent.setup();
    render(<DatePicker label="Até" maxDate={new Date(2027, 11, 31)} />);
    await user.click(screen.getByRole("combobox", { name: "Até" }));
    expect(screen.getByRole("grid", { name: "Novembro de 2026" })).toBeTruthy();
  });

  it("DateTimePicker: dia e hora juntos", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<DateTimePicker label="Começa" onChange={aoMudar} />);
    const campo = screen.getByRole<HTMLInputElement>("combobox", { name: "Começa" });
    await user.click(campo);
    await user.click(dia(4));
    await user.type(screen.getByRole("textbox", { name: "Horário" }), "1430");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 10, 4, 14, 30));
    expect(campo.value).toBe("04/11/2026 14:30");
  });

  it("DateTimePicker: horário pela metade não aplica a hora antiga", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<DateTimePicker label="Começa" defaultValue={new Date(2026, 10, 4, 8, 0)} onChange={aoMudar} />);
    await user.click(screen.getByRole("combobox", { name: "Começa" }));
    // escrever por cima do "08:00" selecionado, sem apagar antes
    await user.tripleClick(screen.getByRole("textbox", { name: "Horário" }));
    await user.keyboard("143");
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Horário" }).value).toBe("14:3");
    expect(screen.getByRole("button", { name: "Aplicar" })).toHaveProperty("disabled", true);
    await user.keyboard("0");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 10, 4, 14, 30));
  });
});

describe("DateInput e TimeInput", () => {
  it("DateInput: digitar com a máscara avisa o dia completo; apagar avisa vazio", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(<DateInput label="Dia" onChange={aoMudar} />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Dia" });
    await user.type(campo, "15092026");
    expect(campo.value).toBe("15/09/2026");
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 8, 15));
    expect(campo.validity.valid).toBe(true);
    await user.clear(campo);
    await user.tab();
    expect(aoMudar).toHaveBeenLastCalledWith(null);
    expect(campo.validity.valid).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
    await semViolacoes(container);
  });

  // o defeito: o texto sumia ao sair, e o formulário salvava "sem prazo" sem ninguém ver
  it.each([
    ["antes do limite", "31122025", "31/12/2025", "A partir de 11/11/2026", new Date(2025, 11, 31)],
    ["hoje, com o limite de amanhã", "10112026", "10/11/2026", "A partir de 11/11/2026", new Date(2026, 10, 10)],
    ["depois do limite", "01012028", "01/01/2028", "Até 31/12/2027", new Date(2028, 0, 1)],
    ["dia que não existe", "31022027", "31/02/2027", "Data inválida", new Date(NaN)],
    ["ano com dois dígitos", "311226", "31/12/26", "Use dd/mm/aaaa", new Date(NaN)],
    ["dia que o app exclui", "25122026", "25/12/2026", "Este dia não pode ser escolhido", new Date(2026, 11, 25)],
  ])("DateInput: %s continua escrito, com erro, e o formulário não envia", async (_, teclas, escrito, erro, valor) => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const aoEnviar = vi.fn((e: SubmitEvent) => e.preventDefault());
    const { container } = render(
      <form onSubmit={aoEnviar}>
        <DateInput label="Até" minDate={new Date(2026, 10, 11)} maxDate={new Date(2027, 11, 31)} excludeDate={(d) => d.getMonth() === 11 && d.getDate() === 25} onChange={aoMudar} />
        <button type="submit">Salvar</button>
      </form>,
    );
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Até" });
    await user.type(campo, teclas);
    // o Enter não passa pelo sair do campo
    await user.keyboard("{Enter}");
    expect(aoEnviar).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe(erro);
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(aoEnviar).not.toHaveBeenCalled();
    expect(campo.value).toBe(escrito);
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe(erro);
    expect(aoMudar).toHaveBeenLastCalledWith(valor);
    expect(aoMudar).not.toHaveBeenCalledWith(null);
    await semViolacoes(container);

    await user.clear(campo);
    await user.type(campo, "15122026");
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(aoEnviar).toHaveBeenCalledOnce();
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 11, 15));
  });

  it("DateInput: incompleto só mostra o erro ao sair do campo", async () => {
    const user = userEvent.setup();
    render(<DateInput label="Dia" />);
    await user.type(screen.getByRole("textbox", { name: "Dia" }), "3112");
    expect(screen.queryByRole("alert")).toBeNull();
    await user.tab();
    expect(screen.getByRole("alert").textContent).toBe("Use dd/mm/aaaa");
  });

  it("DateInput: o valor que já veio fora do limite não acusa erro", () => {
    render(<DateInput label="Até" value={new Date(2025, 0, 10)} minDate={new Date(2026, 10, 11)} />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Até" });
    expect(campo.value).toBe("10/01/2025");
    expect(campo.validity.valid).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("DateInput: escolher no calendário o dia de antes troca o texto errado", async () => {
    const user = userEvent.setup();
    render(<DateInput label="Dia" defaultValue={new Date(2026, 10, 5)} />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Dia" });
    await user.clear(campo);
    await user.type(campo, "05112026");
    await user.type(campo, "{Backspace}{Backspace}");
    await user.click(screen.getByRole("button", { name: "Escolher data: Dia" }));
    await user.click(dia(5));
    expect(campo.value).toBe("05/11/2026");
    expect(campo.validity.valid).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  /** O campo como uma ficha o usa: o valor no estado da tela, e o Desfazer. */
  function Ficha({ minimo, recusa }: { minimo?: Date; recusa?: (d: DateValue) => boolean }) {
    const [fim, setFim] = useState<DateValue>(null);
    const [aberta, setAberta] = useState(true);
    return (
      <>
        {aberta && <DateInput label="Fim" minDate={minimo} value={fim} onChange={(d) => !recusa?.(d) && setFim(d)} />}
        <button onClick={() => setFim(null)}>Desfazer</button>
        <button onClick={() => setAberta((v) => !v)}>Linha</button>
      </>
    );
  }
  const fim = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Fim" });

  it("DateInput: o Desfazer da tela tira o texto errado", async () => {
    const user = userEvent.setup();
    render(<Ficha />);
    await user.type(fim(), "311226");
    await user.click(screen.getByRole("button", { name: "Desfazer" }));
    expect(fim().value).toBe("");
    expect(fim().validity.valid).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("DateInput: o campo que some e volta continua com erro, até receber uma data", async () => {
    const user = userEvent.setup();
    render(<Ficha />);
    await user.type(fim(), "311226");
    await user.click(screen.getByRole("button", { name: "Linha" }));
    await user.click(screen.getByRole("button", { name: "Linha" }));
    expect(screen.getByRole("alert").textContent).toBe("Data inválida");
    expect(fim().validity.customError).toBe(true);
    await user.type(fim(), "31122026");
    expect(fim().value).toBe("31/12/2026");
    expect(fim().validity.valid).toBe(true);
  });

  it("DateInput: a data inválida que vem da tela é outra a cada desenho, e o texto não se perde", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DateInput label="Dia" value={new Date(NaN)} />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Dia" });
    expect(campo.value).toBe("");
    expect(screen.getByRole("alert").textContent).toBe("Data inválida");
    await user.type(campo, "311");
    rerender(<DateInput label="Dia" value={new Date(NaN)} />);
    rerender(<DateInput label="Dia" value={new Date(NaN)} />);
    expect(campo.value).toBe("31/1");
    await user.click(screen.getByRole("button", { name: "Escolher data: Dia" }));
    expect(screen.getByRole("grid", { name: "Novembro de 2026" })).toBeTruthy();
  });

  it.each(["filled", "cell"] as const)("DateInput só leitura: lê a data, recebe o foco e não abre, não limpa nem muda (%s)", async (variant) => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(<DateInput label="Início" name="inicio" variant={variant} value={new Date(2026, 10, 5)} onChange={aoMudar} readOnly />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Início" });
    expect([campo.value, campo.name, campo.readOnly, campo.disabled]).toEqual(["05/11/2026", "inicio", true, false]);
    await user.tab();
    expect(document.activeElement).toBe(campo);
    await user.keyboard("{Backspace}1");
    expect(screen.queryByRole("button")).toBeNull();
    expect(campo.value).toBe("05/11/2026");
    expect(aoMudar).not.toHaveBeenCalled();
    // sem o contorno de quem se pode editar, e sem o apagado do desabilitado
    expect(container.querySelector("[data-readonly]")).not.toBeNull();
    expect(container.querySelector("[data-disabled]")).toBeNull();
    await semViolacoes(container);
  });

  it("DateInput: a data errada continua a travar o formulário depois de passar por só leitura", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<DateInput label="Dia" />);
    await user.type(screen.getByLabelText("Dia"), "31022026");
    rerender(<DateInput label="Dia" readOnly />);
    rerender(<DateInput label="Dia" />);
    const campo = screen.getByLabelText<HTMLInputElement>("Dia");
    expect([campo.value, campo.validity.customError]).toEqual(["31/02/2026", true]);
  });

  it("DateInput: o limite que é data inválida não limita", async () => {
    const user = userEvent.setup();
    render(<DateInput label="Dia" minDate={new Date(NaN)} maxDate={new Date(NaN)} />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Dia" });
    await user.type(campo, "05112026");
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Escolher data: Dia" }));
    await user.click(dia(6));
    expect(campo.value).toBe("06/11/2026");
  });

  it("DateInput: o erro do app não pisca no meio da digitação; com o texto certo, é ele que vale", async () => {
    const user = userEvent.setup();
    render(<DateInput label="Dia" error="Erro da tela" />);
    const campo = screen.getByRole("textbox", { name: "Dia" });
    expect(screen.getByRole("alert").textContent).toBe("Erro da tela");
    await user.type(campo, "311");
    expect(screen.queryByRole("alert")).toBeNull();
    await user.tab();
    expect(screen.getByRole("alert").textContent).toBe("Use dd/mm/aaaa");
    await user.clear(campo);
    await user.type(campo, "31122026");
    expect(screen.getByRole("alert").textContent).toBe("Erro da tela");
  });

  it("DateInput: o erro segue o limite de agora", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Ficha minimo={new Date(2026, 11, 1)} />);
    await user.type(fim(), "20112026");
    expect(screen.getByRole("alert").textContent).toBe("A partir de 01/12/2026");
    rerender(<Ficha minimo={new Date(2026, 10, 15)} />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(fim().validity.valid).toBe(true);
    rerender(<Ficha minimo={new Date(2026, 11, 1)} />);
    expect(fim().validity.customError).toBe(true);
  });

  it("DateInput: a tela que recusa o valor não apaga o que se digita; o dia recusado volta ao sair", async () => {
    const user = userEvent.setup();
    render(<Ficha recusa={(d) => !!d} />);
    await user.type(fim(), "3112");
    expect(fim().value).toBe("31/12");
    await user.type(fim(), "2026");
    expect(fim().value).toBe("31/12/2026");
    await user.tab();
    expect(fim().value).toBe("");
  });

  it("DateInput: o ícone abre o calendário", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<DateInput label="Dia" onChange={aoMudar} />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Dia" });
    await user.click(screen.getByRole("button", { name: "Escolher data: Dia" }));
    await user.click(dia(5));
    expect(aoMudar).toHaveBeenLastCalledWith(new Date(2026, 10, 5));
    expect(campo.value).toBe("05/11/2026");
  });

  it("DateInput: defaultMonth chega ao calendário", async () => {
    const user = userEvent.setup();
    render(<DateInput label="Dia" defaultMonth={new Date(2026, 0, 20)} />);
    await user.click(screen.getByRole("button", { name: "Escolher data: Dia" }));
    expect(screen.getByRole("grid", { name: "Janeiro de 2026" })).toBeTruthy();
  });

  // o defeito: ao sair do campo voltava a última hora boa, ou nada, e o formulário salvava isso sem ninguém ver
  it.each([
    ["que não existe", "2599", "25:99", "Hora inválida"],
    ["incompleta", "143", "14:3", "Use hh:mm"],
  ])("TimeInput: a hora %s continua escrita, com erro, e o formulário não envia", async (_, teclas, escrito, erro) => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const aoEnviar = vi.fn((e: SubmitEvent) => e.preventDefault());
    const { container } = render(
      <form onSubmit={aoEnviar}>
        <TimeInput label="Abre" defaultValue="10:00" onChange={aoMudar} />
        <button type="submit">Salvar</button>
      </form>,
    );
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Abre" });
    await user.clear(campo);
    expect(aoMudar).toHaveBeenLastCalledWith("");
    expect(campo.validity.valid).toBe(true);
    await user.type(campo, teclas);
    // o Enter não passa pelo sair do campo
    await user.keyboard("{Enter}");
    expect(aoEnviar).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe(erro);
    await user.tab();
    expect(campo.value).toBe(escrito);
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(aoMudar).toHaveBeenLastCalledWith(escrito);
    await semViolacoes(container);

    await user.clear(campo);
    await user.type(campo, "0805");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(aoMudar).toHaveBeenLastCalledWith("08:05");
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(aoEnviar).toHaveBeenCalledOnce();
  });

  it("TimeInput: incompleto só mostra o erro ao sair do campo; o erro da tela espera", async () => {
    const user = userEvent.setup();
    render(<TimeInput label="Abre" error="Erro da tela" />);
    expect(screen.getByRole("alert").textContent).toBe("Erro da tela");
    await user.type(screen.getByRole("textbox", { name: "Abre" }), "14");
    expect(screen.queryByRole("alert")).toBeNull();
    await user.tab();
    expect(screen.getByRole("alert").textContent).toBe("Use hh:mm");
  });

  it("TimeInput: a tela que só aceita hora certa não apaga o que se digita; a hora recusada volta ao sair", async () => {
    const user = userEvent.setup();
    const campo = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Abre" });
    const { rerender } = render(<TimeInput label="Abre" value="10:00" />);
    await user.clear(campo());
    await user.type(campo(), "2599");
    await user.tab();
    expect(campo().value).toBe("25:99");
    expect(campo().validity.customError).toBe(true);
    await user.clear(campo());
    await user.type(campo(), "1130");
    await user.tab();
    expect(campo().value).toBe("10:00");
    rerender(<TimeInput label="Abre" value="09:00" />);
    expect(campo().value).toBe("09:00");
  });

  it("TimeInput: a hora com segundos do banco aparece sem eles e sem erro; o ref e o onInvalid da tela continuam valendo", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    const aoRecusar = vi.fn();
    render(<form><TimeInput label="Abre" value="10:00:00" ref={ref} onInvalid={aoRecusar} /></form>);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Abre" });
    expect(campo.value).toBe("10:00");
    expect(campo.validity.valid).toBe(true);
    expect(ref.current).toBe(campo);
    await user.type(campo, "{Backspace}");
    expect(campo.checkValidity()).toBe(false);
    expect(aoRecusar).toHaveBeenCalledOnce();
  });

  it("TimeInput: a hora sem o zero que vem da tela aparece com ele, sem erro", () => {
    render(<TimeInput label="Abre" value="9:30" />);
    const campo = screen.getByRole<HTMLInputElement>("textbox", { name: "Abre" });
    expect(campo.value).toBe("09:30");
    expect(campo.validity.valid).toBe(true);
  });
});
