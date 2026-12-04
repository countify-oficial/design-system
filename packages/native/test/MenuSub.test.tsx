import { fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { Button, Menu } from "../src";

function Analise({ exportar }: { exportar: (f: string) => void }) {
  const [colunas, setColunas] = useState(["Código de barras", "Produto"]);
  const [ordem, setOrdem] = useState("vendas");
  return (
    <Menu>
      <Menu.Target><Button>Ações</Button></Menu.Target>
      <Menu.Dropdown>
        <Menu.Item>Editar</Menu.Item>
        <Menu.Sub label="Exportar">
          <Menu.Item onPress={() => exportar("CSV")}>CSV</Menu.Item>
          <Menu.Item onPress={() => exportar("Excel")}>Excel</Menu.Item>
        </Menu.Sub>
        {["Código de barras", "Produto", "Descrição"].map((c) => (
          <Menu.CheckboxItem key={c} checked={colunas.includes(c)} onChange={(v) => setColunas((cs) => (v ? [...cs, c] : cs.filter((x) => x !== c)))}>
            {c}
          </Menu.CheckboxItem>
        ))}
        <Menu.RadioGroup value={ordem} onChange={setOrdem}>
          <Menu.RadioItem value="vendas">Mais vendidos</Menu.RadioItem>
          <Menu.RadioItem value="preco">Menor preço</Menu.RadioItem>
        </Menu.RadioGroup>
      </Menu.Dropdown>
    </Menu>
  );
}

describe("Menu.Sub e itens marcáveis (React Native)", () => {
  it("submenu: troca a folha pelos itens dele, Voltar volta, escolher fecha e reabre no primeiro nível", async () => {
    const exportar = jest.fn();
    await render(<Analise exportar={exportar} />);
    await fireEvent.press(screen.getByRole("button", { name: "Ações" }));
    await fireEvent.press(screen.getByRole("menuitem", { name: "Exportar" }));
    expect(screen.queryByRole("menuitem", { name: "Editar" })).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.getByRole("menuitem", { name: "Editar" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("menuitem", { name: "Exportar" }));
    await fireEvent.press(screen.getByRole("menuitem", { name: "Excel" }));
    expect(exportar).toHaveBeenCalledWith("Excel");
    expect(screen.queryByRole("menuitem")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Ações" }));
    expect(screen.getByRole("menuitem", { name: "Editar" })).toBeOnTheScreen();
  });

  it("itens marcáveis: checkbox e radio com o estado marcado; marcar não fecha a folha", async () => {
    await render(<Analise exportar={jest.fn()} />);
    await fireEvent.press(screen.getByRole("button", { name: "Ações" }));
    expect(screen.getByRole("checkbox", { name: "Descrição" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Produto" })).toBeChecked();
    await fireEvent.press(screen.getByRole("checkbox", { name: "Descrição" }));
    expect(screen.getByRole("checkbox", { name: "Descrição" })).toBeChecked();
    await fireEvent.press(screen.getByRole("radio", { name: "Menor preço" }));
    expect(screen.getByRole("radio", { name: "Menor preço" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Mais vendidos" })).not.toBeChecked();
    expect(screen.getByRole("menuitem", { name: "Editar" })).toBeOnTheScreen();
  });
});
