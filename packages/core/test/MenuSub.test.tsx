import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button, Menu } from "../src";
import { semViolacoes } from "./setup";

function Analise({ exportar = () => undefined, trigger }: { exportar?: (f: string) => void; trigger?: "context" }) {
  const [colunas, setColunas] = useState(["Código de barras", "Produto"]);
  const [ordem, setOrdem] = useState("vendas");
  return (
    <Menu trigger={trigger}>
      <Menu.Target>{trigger ? <button type="button" data-testid="area">Lume Jardins</button> : <Button>Ações</Button>}</Menu.Target>
      <Menu.Dropdown aria-label="Análise">
        <Menu.Item>Editar</Menu.Item>
        <Menu.Sub label="Exportar">
          <Menu.Item onClick={() => exportar("CSV")}>CSV</Menu.Item>
          <Menu.Item onClick={() => exportar("Excel")}>Excel</Menu.Item>
        </Menu.Sub>
        <Menu.Divider />
        <Menu.Label>Colunas</Menu.Label>
        {["Código de barras", "Produto", "Descrição"].map((c) => (
          <Menu.CheckboxItem
            key={c}
            checked={colunas.includes(c)}
            onChange={(v) => setColunas((cs) => (v ? [...cs, c] : cs.filter((x) => x !== c)))}
          >
            {c}
          </Menu.CheckboxItem>
        ))}
        <Menu.RadioGroup aria-label="Ordenar por" value={ordem} onChange={setOrdem}>
          <Menu.RadioItem value="vendas">Mais vendidos</Menu.RadioItem>
          <Menu.RadioItem value="preco">Menor preço</Menu.RadioItem>
        </Menu.RadioGroup>
        <Menu.Item color="down">Excluir</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

describe("Menu.Sub, Menu.CheckboxItem e Menu.RadioItem", () => {
  it("submenu pelo mouse: abre ao passar; escolher um item final fecha tudo e devolve o foco ao botão", async () => {
    const user = userEvent.setup();
    const exportar = vi.fn();
    const { baseElement } = render(<Analise exportar={exportar} />);
    await user.click(screen.getByRole("button", { name: "Ações" }));
    const exportarItem = screen.getByRole("menuitem", { name: "Exportar" });
    expect(exportarItem.getAttribute("aria-haspopup")).toBe("menu");
    expect(exportarItem.getAttribute("aria-expanded")).toBe("false");
    await user.hover(exportarItem);
    const sub = await screen.findByRole("menu", { name: "Exportar" });
    expect(exportarItem.getAttribute("aria-expanded")).toBe("true");
    await semViolacoes(baseElement);
    // clicar dentro do submenu não conta como "fora" do menu de fora
    await user.click(screen.getByRole("menuitem", { name: "Excel" }));
    expect(exportar).toHaveBeenCalledWith("Excel");
    await waitFor(() => expect(screen.queryAllByRole("menu")).toEqual([]));
    expect(sub.isConnected).toBe(false);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Ações" })));
  });

  it("submenu pelo teclado: seta para a direita e Enter abrem; seta para a esquerda e Esc voltam ao item", async () => {
    const user = userEvent.setup();
    const exportar = vi.fn();
    render(<Analise exportar={exportar} />);
    screen.getByRole("button", { name: "Ações" }).focus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Editar"));
    await user.keyboard("{ArrowDown}");
    const exportarItem = screen.getByRole("menuitem", { name: "Exportar" });
    expect(document.activeElement).toBe(exportarItem);
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("CSV"));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Excel");
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Exportar" })).toBeNull());
    expect(document.activeElement).toBe(exportarItem);
    // o menu de fora continua aberto
    expect(screen.getByRole("menu", { name: "Ações" })).toBeTruthy();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("CSV"));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Exportar" })).toBeNull());
    expect(screen.getByRole("menu", { name: "Ações" })).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(exportarItem));
    await user.keyboard(" ");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("CSV"));
    await user.keyboard("{Enter}");
    expect(exportar).toHaveBeenCalledWith("CSV");
    await waitFor(() => expect(screen.queryAllByRole("menu")).toEqual([]));
  });

  it("itens marcáveis: o check na coluna do ícone, aria-checked, e marcar não fecha o menu", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<Analise />);
    await user.click(screen.getByRole("button", { name: "Ações" }));
    const caixas = screen.getAllByRole("menuitemcheckbox");
    expect(caixas.map((c) => [c.textContent, c.getAttribute("aria-checked")])).toEqual([
      ["Código de barras", "true"],
      ["Produto", "true"],
      ["Descrição", "false"],
    ]);
    // desmarcado, o ícone fica e só não aparece: os textos continuam alinhados
    expect(caixas[2]?.querySelector("svg")).toBeTruthy();
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Descrição" }));
    expect(screen.getByRole("menuitemcheckbox", { name: "Descrição" }).getAttribute("aria-checked")).toBe("true");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("menuitemcheckbox", { name: "Descrição" }).getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("group", { name: "Ordenar por" })).toBeTruthy();
    await user.click(screen.getByRole("menuitemradio", { name: "Menor preço" }));
    expect(screen.getAllByRole("menuitemradio").map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true"]);
    expect(screen.getByRole("menu", { name: "Ações" })).toBeTruthy();
    await semViolacoes(baseElement);
  });

  it("dois submenus: abrir um fecha o outro; sair do item sem ir ao submenu fecha", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <Menu.Target><Button>Ações</Button></Menu.Target>
        <Menu.Dropdown>
          <Menu.Sub label="Exportar"><Menu.Item>CSV</Menu.Item></Menu.Sub>
          <Menu.Sub label="Imprimir"><Menu.Item>Etiquetas</Menu.Item></Menu.Sub>
          <Menu.Item>Editar</Menu.Item>
        </Menu.Dropdown>
      </Menu>,
    );
    await user.click(screen.getByRole("button", { name: "Ações" }));
    await user.click(screen.getByRole("menuitem", { name: "Exportar" }));
    expect(await screen.findByRole("menu", { name: "Exportar" })).toBeTruthy();
    await user.hover(screen.getByRole("menuitem", { name: "Imprimir" }));
    expect(await screen.findByRole("menu", { name: "Imprimir" })).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Exportar" })).toBeNull());
    await user.hover(screen.getByRole("menuitem", { name: "Editar" }));
    await waitFor(() => expect(screen.queryByRole("menu", { name: "Imprimir" })).toBeNull());
  });

  it("menu de contexto com submenu", async () => {
    const user = userEvent.setup();
    const exportar = vi.fn();
    render(<Analise exportar={exportar} trigger="context" />);
    const area = screen.getByTestId("area");
    fireEvent.keyDown(area, { key: "F10", shiftKey: true });
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Editar"));
    await user.keyboard("{ArrowDown}{ArrowRight}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("CSV"));
    await user.keyboard("{Enter}");
    expect(exportar).toHaveBeenCalledWith("CSV");
    await waitFor(() => expect(screen.queryAllByRole("menu")).toEqual([]));
  });
});
