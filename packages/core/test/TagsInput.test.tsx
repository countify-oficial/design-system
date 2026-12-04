import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { TagsInput, type TagsInputProps } from "../src";
import { semViolacoes } from "./setup";

// o jsdom não tem captura do ponteiro nem posição na tela: cada teste do arrasto diz onde está cada etiqueta
(Element.prototype as Partial<Element>).setPointerCapture ??= () => undefined;

const etiqueta = (nome: string) => screen.getByRole("group", { name: new RegExp(`^${nome}(,|$)`) });

/** Controlado, como no app: o value muda com o onChange. */
function Grade(props: Partial<TagsInputProps>) {
  const [tamanhos, setTamanhos] = useState(["P", "M", "G"]);
  return (
    <TagsInput
      label="Tamanhos"
      {...props}
      value={tamanhos}
      onChange={(v) => {
        setTamanhos(v);
        props.onChange?.(v);
      }}
    />
  );
}

describe("TagsInput sortable", () => {
  it("Alt + seta para o lado move a etiqueta, avisa o leitor de tela e o foco vai junto", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(<Grade sortable onChange={aoMudar} />);
    etiqueta("P").focus();
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(aoMudar).toHaveBeenLastCalledWith(["M", "P", "G"]);
    expect(screen.getByRole("status").textContent).toBe("P: posição 2 de 3");
    expect(document.activeElement).toBe(etiqueta("P"));
    await user.keyboard("{Alt>}{ArrowLeft}{ArrowLeft}{/Alt}");
    // na ponta não sai do lugar
    expect(aoMudar).toHaveBeenCalledTimes(2);
    expect(aoMudar).toHaveBeenLastCalledWith(["P", "M", "G"]);
    await semViolacoes(container);
  });

  it("arrasta com o ponteiro: solta depois da última; um clique parado não move", () => {
    const aoMudar = vi.fn();
    render(<Grade sortable onChange={aoMudar} />);
    const [p, , g] = ["P", "M", "G"].map(etiqueta) as [HTMLElement, HTMLElement, HTMLElement];
    g.getBoundingClientRect = () => DOMRect.fromRect({ x: 90, y: 0, width: 20, height: 24 });
    document.elementFromPoint = () => g;
    fireEvent.pointerDown(p, { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(p, { pointerId: 1, clientX: 2, clientY: 0 });
    fireEvent.pointerUp(p, { pointerId: 1, clientX: 2, clientY: 0 });
    expect(aoMudar).not.toHaveBeenCalled();
    fireEvent.pointerDown(p, { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(p, { pointerId: 1, clientX: 105, clientY: 5 });
    expect(etiqueta("G").dataset["drop"]).toBe("after");
    expect(etiqueta("P").dataset["dragging"]).toBe("true");
    fireEvent.pointerUp(p, { pointerId: 1, clientX: 105, clientY: 5 });
    expect(aoMudar).toHaveBeenLastCalledWith(["M", "G", "P"]);
    expect(etiqueta("G").dataset["drop"]).toBeUndefined();
  });

  it("sem sortable nem editable, as etiquetas não recebem foco (como antes)", () => {
    render(<TagsInput label="Categorias" defaultValue={["Calçados"]} />);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByText("Calçados").closest("[tabindex]")).toBeNull();
  });
});

describe("TagsInput lockedValues e pillDescription", () => {
  it("a travada não tem ×, não sai com Backspace nem com Limpar; a descrição entra no nome", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const produtos: Record<string, number> = { P: 8, G: 3 };
    const { container } = render(<Grade sortable clearable lockedValues={["P", "G"]} pillDescription={(t) => produtos[t]} onChange={aoMudar} />);
    expect(etiqueta("P").getAttribute("aria-label")).toBe("P, 8");
    expect(etiqueta("M").getAttribute("aria-label")).toBe("M");
    expect(screen.queryByRole("button", { name: "Remover P" })).toBeNull();
    expect(screen.getByRole("button", { name: "Remover M" })).toBeTruthy();
    await user.click(screen.getByRole("combobox", { name: "Tamanhos" }));
    await user.keyboard("{Backspace}");
    expect(aoMudar).not.toHaveBeenCalled();
    etiqueta("G").focus();
    await user.keyboard("{Delete}");
    expect(aoMudar).not.toHaveBeenCalled();
    await semViolacoes(container);
    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(aoMudar).toHaveBeenLastCalledWith(["P", "G"]);
  });

  it("Delete na etiqueta livre a tira e o foco vai para o campo", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    render(<Grade sortable onChange={aoMudar} />);
    etiqueta("M").focus();
    await user.keyboard("{Delete}");
    expect(aoMudar).toHaveBeenLastCalledWith(["P", "G"]);
    expect(document.activeElement).toBe(screen.getByRole("combobox", { name: "Tamanhos" }));
  });
});

describe("TagsInput editable", () => {
  it("duplo clique abre o campo; Enter grava, chama onRename com a posição e devolve o foco", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const aoRenomear = vi.fn();
    const { container } = render(<Grade editable onChange={aoMudar} onRename={aoRenomear} />);
    await user.dblClick(etiqueta("M"));
    const campo = screen.getByRole("textbox", { name: "Renomear M" });
    expect(document.activeElement).toBe(campo);
    await semViolacoes(container);
    await user.clear(campo);
    await user.type(campo, "Médio{Enter}");
    expect(aoMudar).toHaveBeenLastCalledWith(["P", "Médio", "G"]);
    expect(aoRenomear).toHaveBeenCalledWith(1, "M", "Médio");
    expect(document.activeElement).toBe(etiqueta("Médio"));
  });

  it("F2 abre; Esc desiste; vazio e repetido (sem acento e maiúsculas) não entram; sair do campo grava", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const aoRenomear = vi.fn();
    render(<Grade editable allowDuplicates={false} onChange={aoMudar} onRename={aoRenomear} />);
    etiqueta("P").focus();
    await user.keyboard("{F2}");
    await user.keyboard("{Control>}a{/Control}XX{Escape}");
    expect(screen.queryByRole("textbox", { name: "Renomear P" })).toBeNull();
    expect(document.activeElement).toBe(etiqueta("P"));
    await user.keyboard("{Enter}");
    await user.clear(screen.getByRole("textbox", { name: "Renomear P" }));
    await user.keyboard("{Enter}");
    etiqueta("P").focus();
    await user.keyboard("{Enter}{Control>}a{/Control}g{Enter}");
    expect(aoMudar).not.toHaveBeenCalled();
    expect(aoRenomear).not.toHaveBeenCalled();
    etiqueta("P").focus();
    await user.keyboard("{Enter}{Control>}a{/Control}PP");
    await user.click(screen.getByRole("combobox", { name: "Tamanhos" }));
    expect(aoMudar).toHaveBeenLastCalledWith(["PP", "M", "G"]);
    expect(aoRenomear).toHaveBeenCalledWith(0, "P", "PP");
  });

  it("desligado: sem foco nem edição", async () => {
    const user = userEvent.setup();
    render(<Grade editable sortable disabled />);
    await user.dblClick(screen.getByText("P"));
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
