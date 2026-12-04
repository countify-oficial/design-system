import { colors } from "@countify-oficial/tokens";
import { render, screen } from "@testing-library/react-native";
import { Meter } from "../src";

const l = colors.light;
const partes = (barra: { props: unknown }) => (barra.props as { children: unknown[] }).children.filter(Boolean);

describe("Meter com sections (React Native)", () => {
  it("barra de 16 com canto 8 no md e de 24 com canto 12 no lg", async () => {
    await render(
      <>
        <Meter accessibilityLabel="md" sections={[{ label: "Disponível", value: 1 }]} />
        <Meter accessibilityLabel="lg" size="lg" sections={[{ label: "Disponível", value: 1 }]} />
      </>,
    );
    expect(screen.getByRole("progressbar", { name: "md" })).toHaveStyle({ height: 16, borderRadius: 8, backgroundColor: l.borderStrong });
    expect(screen.getByRole("progressbar", { name: "lg" })).toHaveStyle({ height: 24, borderRadius: 12, backgroundColor: l.divider });
  });

  it("soma maior que max: a escala vai até a soma e as partes não encolhem", async () => {
    await render(<Meter accessibilityLabel="Orçamento" max={100} axis sections={[{ label: "Gasto", value: 100 }, { label: "Extra", value: 60 }]} />);
    const barra = screen.getByRole("progressbar", { name: "Orçamento" });
    expect(barra.props).toMatchObject({ accessibilityValue: { max: 160, now: 160 } });
    expect(partes(barra).map((p) => (p as { props: { style: { width: string } } }).props.style.width)).toEqual(["62.5%", "37.5%"]);
    expect(screen.getAllByText("160", { includeHiddenElements: true })).toHaveLength(2);
  });

  it("sections vazia: trilho vazio, o leitor de tela ouve 0, sem eixo nem legenda", async () => {
    await render(<Meter label="Estoque" axis sections={[]} />);
    const barra = screen.getByRole("progressbar", { name: "Estoque" });
    expect(barra.props).toMatchObject({ accessibilityValue: { min: 0, max: 0, now: 0, text: "0" } });
    expect(partes(barra)).toHaveLength(0);
    expect(screen.getAllByText("0", { includeHiddenElements: true })).toHaveLength(1);
  });

  it("sem value nem sections: barra em 0% e o aviso no console (só no desenvolvimento)", async () => {
    const aviso = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    await render(<Meter accessibilityLabel="Sem nada" />);
    expect(screen.getByRole("progressbar", { name: "Sem nada" }).props).toMatchObject({ accessibilityValue: { now: 0 } });
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining("passe value ou sections"));
    aviso.mockRestore();
  });
});
