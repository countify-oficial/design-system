import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Meter } from "../src";
import { semViolacoes } from "./setup";

describe("Meter", () => {
  it("meta: role meter na escala do app, a porcentagem em destaque, o esperado e as legendas", async () => {
    const { container } = render(
      <Meter
        label="Faturamento"
        value={71400}
        max={180000}
        marker={66000}
        startLabel="R$ 71.400 de R$ 180.000"
        endLabel="dia 11 de 30"
        footer="1.428 peças vendidas no mês"
      />,
    );
    const m = screen.getByRole("meter", { name: "Faturamento" });
    expect([m.getAttribute("aria-valuemin"), m.getAttribute("aria-valuemax"), m.getAttribute("aria-valuenow")]).toEqual(["0", "180000", "71400"]);
    expect(m.getAttribute("aria-valuetext")).toBe("39,7%");
    expect(screen.getByText("39,7%")).toBeTruthy();
    expect((m.firstElementChild as HTMLElement).style.getPropertyValue("--progress-value")).toMatch(/^39\.66/);
    expect((m.lastElementChild as HTMLElement).style.getPropertyValue("--progress-marker")).toMatch(/^36\.66/);
    expect(screen.getByText("dia 11 de 30")).toBeTruthy();
    expect(screen.getByText("1.428 peças vendidas no mês")).toBeTruthy();
    expect(screen.queryByRole("progressbar")).toBeNull();
    await semViolacoes(container);
  });

  it("valor fora da escala fica preso; valueText e aria-label trocam o que o leitor de tela diz", () => {
    render(<Meter value={250} min={50} max={150} valueText="Passou da meta" aria-label="Meta de vendas" />);
    const m = screen.getByRole("meter", { name: "Meta de vendas" });
    expect(m.getAttribute("aria-valuenow")).toBe("150");
    expect(m.getAttribute("aria-valuetext")).toBe("Passou da meta");
    expect((m.firstElementChild as HTMLElement).style.getPropertyValue("--progress-value")).toBe("100%");
  });

  it("lg (conversão): sem rótulo, valor com a variação, tom e legenda; valueLabel null esconde o número", async () => {
    const { container, rerender } = render(
      <Meter size="lg" value={25} max={180} color="up" diff={1} diffFormat={() => "1,0 pt"} diffLabel="vs. qua." aria-label="Conversão" startLabel="25 compraram" endLabel="155 sem comprar · 180 visitantes" />,
    );
    expect(container.firstElementChild?.getAttribute("data-size")).toBe("lg");
    expect(screen.getByText("13,9%")).toBeTruthy();
    expect(screen.getByText("alta de 1,0 pt")).toBeTruthy();
    const m = screen.getByRole("meter", { name: "Conversão" });
    expect((m.firstElementChild as HTMLElement).style.getPropertyValue("--tone-fill")).toBe("var(--cf-color-up)");
    await semViolacoes(container);
    rerender(<Meter value={25} max={180} valueLabel={null} aria-label="Conversão" />);
    expect(screen.queryByText("13,9%")).toBeNull();
  });

  it("sections: uma barra só (role meter) com as partes proporcionais, o texto lido de todas, eixo e legenda", async () => {
    const { container } = render(
      <Meter
        label="Estoque da Loja Centro"
        valueLabel="1.240 peças"
        axis
        sections={[
          { label: "Disponível", value: 860 },
          { label: "Reservado", value: 190, color: "warn" },
          { label: "Em trânsito", value: 150, striped: true },
          { label: "Avariado", value: 40, color: "down" },
        ]}
      />,
    );
    const m = screen.getByRole("meter", { name: "Estoque da Loja Centro" });
    expect(screen.getAllByRole("meter")).toHaveLength(1);
    expect([m.getAttribute("aria-valuemin"), m.getAttribute("aria-valuemax"), m.getAttribute("aria-valuenow")]).toEqual(["0", "1240", "1240"]);
    expect(m.getAttribute("aria-valuetext")).toBe("Disponível 860, Reservado 190, Em trânsito 150, Avariado 40");
    const partes = [...m.children] as HTMLElement[];
    expect(partes.map((p) => p.style.getPropertyValue("--meter-part").slice(0, 5))).toEqual(["69.35", "15.32", "12.09", "3.225"]);
    expect(partes[1]?.style.getPropertyValue("--meter-part-c")).toBe("var(--cf-color-warn)");
    expect(partes[2]?.hasAttribute("data-striped")).toBe(true);
    expect(screen.getByText("620")).toBeTruthy();
    expect(screen.getByText("1.240")).toBeTruthy();
    const itens = screen.getAllByRole("listitem");
    expect(itens.map((li) => li.textContent)).toEqual(["Disponível860", "Reservado190", "Em trânsito150", "Avariado40"]);
    await semViolacoes(container);
  });

  it("sections com max: o resto fica como trilho; o padrão do destaque é a soma; parte de 0 não entra na barra", () => {
    render(<Meter aria-label="Orçamento" max={1000} sections={[{ label: "Gasto", value: 400 }, { label: "Comprometido", value: 0 }]} />);
    const m = screen.getByRole("meter", { name: "Orçamento" });
    expect(m.getAttribute("aria-valuemax")).toBe("1000");
    expect(m.children).toHaveLength(1);
    expect((m.firstElementChild as HTMLElement).style.getPropertyValue("--meter-part")).toBe("40%");
    expect(screen.getAllByText("400")).toHaveLength(2);
    expect(screen.getByText("Comprometido")).toBeTruthy();
  });

  it("sections que passam de max: a escala vai até a soma, as partes não encolhem e o eixo acompanha", () => {
    const { container } = render(
      <Meter aria-label="Orçamento" max={100} axis sections={[{ label: "Gasto", value: 100 }, { label: "Extra", value: 60, color: "down" }]} />,
    );
    const m = screen.getByRole("meter", { name: "Orçamento" });
    expect([m.getAttribute("aria-valuemax"), m.getAttribute("aria-valuenow")]).toEqual(["160", "160"]);
    expect([...m.children].map((p) => (p as HTMLElement).style.getPropertyValue("--meter-part"))).toEqual(["62.5%", "37.5%"]);
    expect(container.querySelector("[aria-hidden] > span:last-child")?.textContent).toBe("160");
    expect(screen.getAllByText("160")).toHaveLength(2);
  });

  it("sections vazia: trilho vazio, o leitor de tela ouve 0, sem eixo nem legenda", async () => {
    const { container } = render(<Meter label="Estoque" axis sections={[]} />);
    const m = screen.getByRole("meter", { name: "Estoque" });
    expect([m.getAttribute("aria-valuemax"), m.getAttribute("aria-valuenow"), m.getAttribute("aria-valuetext")]).toEqual(["0", "0", "0"]);
    expect(m.children).toHaveLength(0);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getAllByText("0")).toHaveLength(1);
    await semViolacoes(container);
  });

  it("sem value nem sections: barra em 0% e o aviso no console (só no desenvolvimento)", () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { rerender } = render(<Meter aria-label="Sem nada" />);
    expect(screen.getByRole("meter").getAttribute("aria-valuenow")).toBe("0");
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining("passe value ou sections"));
    aviso.mockClear();
    rerender(<Meter aria-label="Com partes" sections={[]} />);
    rerender(<Meter aria-label="Com valor" value={0} />);
    expect(aviso).not.toHaveBeenCalled();
    aviso.mockRestore();
  });
});
