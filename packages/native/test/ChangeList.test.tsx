import { colors } from "@countify-oficial/tokens";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { ChangeList } from "../src";

const l = colors.light;

describe("ChangeList (React Native)", () => {
  it("resumo com plural, data pt-BR, pares com antes riscado e o leitor de tela lendo antes e depois", async () => {
    await render(
      <ChangeList>
        <ChangeList.Entry
          author="Ana Lima"
          date={new Date(2026, 11, 3, 14, 20)}
          subject="Caneca de porcelana"
          changes={[
            { field: "Preço de venda", before: "R$ 39,90", after: "R$ 44,90" },
            { field: "Marca", before: "Lume" },
          ]}
        />
      </ChangeList>,
    );
    expect(screen.getByText("Ana Lima alterou 2 campos")).toBeOnTheScreen();
    expect(screen.getByText("03/12/2026, 14:20 · Caneca de porcelana")).toBeOnTheScreen();
    expect(screen.getByText("R$ 39,90")).toHaveStyle({ textDecorationLine: "line-through", backgroundColor: l.chip });
    expect(screen.getByText("R$ 44,90")).toHaveStyle({ backgroundColor: l.upTint });
    expect(screen.getByLabelText("Preço de venda, Antes: R$ 39,90, Depois: R$ 44,90")).toBeOnTheScreen();
    expect(screen.getByLabelText("Marca, Antes: Lume, Depois: —")).toBeOnTheScreen();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("recolhida: o botão abre, troca o texto e avisa o app", async () => {
    const aoMudar = jest.fn();
    await render(
      <ChangeList>
        <ChangeList.Entry author="Bruno Reis" title="Bruno Reis criou o cadastro" date={new Date(2026, 10, 28, 9, 5)} defaultOpened={false} onOpenedChange={aoMudar} changes={[{ field: "Nome", after: "Caneca" }]} />
      </ChangeList>,
    );
    expect(screen.getByText("Bruno Reis criou o cadastro")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Ver campos", expanded: false }));
    expect(aoMudar).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("button", { name: "Ocultar campos", expanded: true })).toBeOnTheScreen();
  });

  it("cadastro novo (nenhum antes): o par mostra só o valor, sem \"— →\", e o leitor lê \"Valor\"", async () => {
    await render(
      <ChangeList>
        <ChangeList.Entry author="Bruno Reis" date={0} changes={[{ field: "Nome", after: "Caneca" }, { field: "Situação", before: null, after: "Ativo" }]} />
      </ChangeList>,
    );
    expect(screen.getByLabelText("Nome, Valor: Caneca")).toBeOnTheScreen();
    expect(screen.getByLabelText("Situação, Valor: Ativo")).toBeOnTheScreen();
    expect(screen.queryByText("→")).toBeNull();
    expect(screen.queryByText("—")).toBeNull();
  });
});
