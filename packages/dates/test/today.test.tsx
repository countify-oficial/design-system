import { CountifyProvider } from "@countify-oficial/provider";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Calendar, DateInput, DateLanes, DatePicker, DateTimePicker, EventCalendar } from "../src";

// o app diz que hoje é 31/12/2026; o relógio do computador está um dia à frente (outro mês e outro ano) ou um atrás
const HOJE = "2026-12-31";
const marcado = () => screen.getAllByRole("gridcell", { name: /, hoje/ }).map((d) => d.getAttribute("aria-label"));
const comHoje = (el: ReactElement, today = HOJE) => <CountifyProvider today={today}>{el}</CountifyProvider>;

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"] }));
afterEach(() => vi.useRealTimers());

describe.each([
  ["um dia à frente", new Date(2027, 0, 1, 0, 30)],
  ["um dia atrás", new Date(2026, 11, 30, 23, 30)],
])("o dia do provider com o relógio %s", (_, relogio) => {
  beforeEach(() => vi.setSystemTime(relogio));

  it("Calendar: o mês em que abre, o dia marcado, e o mês e o ano marcados", async () => {
    const user = userEvent.setup();
    render(comHoje(<Calendar />));
    expect(screen.getByRole("grid", { name: "Dezembro de 2026" })).toBeTruthy();
    expect(marcado()).toEqual(["quinta-feira, 31 de dezembro de 2026, hoje"]);
    await user.click(screen.getByRole("button", { name: "Dezembro de 2026, Escolher o mês" }));
    expect(screen.getByRole("gridcell", { name: /dezembro de 2026/ }).hasAttribute("data-today")).toBe(true);
    await user.click(screen.getByRole("button", { name: "2026, Escolher o ano" }));
    expect(screen.getByRole("gridcell", { name: "2026" }).hasAttribute("data-today")).toBe(true);
    expect(screen.getByRole("gridcell", { name: "2027" }).hasAttribute("data-today")).toBe(false);
  });

  it("os campos de data abrem no mês dele, e o EventCalendar também", async () => {
    const user = userEvent.setup();
    for (const [campo, papel, nome] of [
      [<DatePicker key="d" label="Dia" />, "combobox", "Dia"],
      [<DateTimePicker key="h" label="Dia" />, "combobox", "Dia"],
      [<DateInput key="i" label="Dia" />, "button", "Escolher data: Dia"],
    ] as const) {
      render(comHoje(campo));
      await user.click(screen.getByRole(papel, { name: nome }));
      expect(screen.getByRole("grid", { name: "Dezembro de 2026" })).toBeTruthy();
      expect(marcado()).toHaveLength(1);
      cleanup();
    }
    render(comHoje(<EventCalendar />));
    expect(marcado()).toEqual(["quinta-feira, 31 de dezembro de 2026, hoje"]);
  });

  it("DateLanes: a linha Hoje é a dele, e o today do componente vale por cima", () => {
    const posicao = (el: ReactElement) => {
      render(comHoje(el));
      const left = screen.getByText("Hoje").parentElement?.style.left;
      cleanup();
      return left;
    };
    const raias = { lanes: [{ id: "p", label: "Preço" }], start: new Date(2026, 11, 28), days: 7, "aria-label": "Preços" };
    expect(posicao(<DateLanes {...raias} />)).toBe(posicao(<DateLanes {...raias} today={new Date(2026, 11, 31)} />));
    expect(posicao(<DateLanes {...raias} today={new Date(2027, 0, 2)} />)).not.toBe(posicao(<DateLanes {...raias} />));
  });
});

it("o dia do servidor chega com a tela aberta: a marca passa do relógio a ele", () => {
  vi.setSystemTime(new Date(2026, 11, 25, 9, 0));
  const { rerender } = render(
    <CountifyProvider>
      <Calendar />
    </CountifyProvider>,
  );
  expect(marcado()).toEqual(["sexta-feira, 25 de dezembro de 2026, hoje"]);
  rerender(comHoje(<Calendar />, "2026-12-24"));
  expect(marcado()).toEqual(["quinta-feira, 24 de dezembro de 2026, hoje"]);
});
