import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IconPicker } from "../src";
import { semViolacoes } from "./setup";

describe("IconPicker", () => {
  it("busca nos da Countify e nos do Tabler, mostra o ícone em cada opção e devolve o nome", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(<IconPicker label="Ícone" defaultValue="store" onChange={aoMudar} />);
    const campo = screen.getByRole("combobox", { name: "Ícone" });
    expect((campo as HTMLInputElement).value).toBe("store");
    expect(container.querySelector("svg")).not.toBeNull();
    await user.click(campo);
    await user.keyboard("layout-lis");
    const opcao = await screen.findByRole("option", { name: "layout-list" }, { timeout: 5000 });
    expect(opcao.querySelector("svg")).not.toBeNull();
    await user.click(opcao);
    expect(aoMudar).toHaveBeenCalledWith("layout-list", { value: "layout-list", label: "layout-list" });
    await waitFor(() => expect((campo as HTMLInputElement).value).toBe("layout-list"));
    await semViolacoes(container);
  });
});
