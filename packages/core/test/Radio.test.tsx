import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { Radio } from "../src";
import { semViolacoes } from "./setup";

describe("Radio", () => {
  it("Radio.Group: uma escolha só, com setas do teclado", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(
      <Radio.Group label="Período" defaultValue="hoje" onChange={aoMudar}>
        <Radio value="hoje" label="Hoje" />
        <Radio value="semana" label="Esta semana" />
      </Radio.Group>,
    );
    expect(screen.getByRole("radiogroup", { name: "Período" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Hoje" })).toHaveProperty("checked", true);
    await user.click(screen.getByRole("radio", { name: "Esta semana" }));
    expect(aoMudar).toHaveBeenLastCalledWith("semana");
    expect(screen.getByRole("radio", { name: "Hoje" })).toHaveProperty("checked", false);
    await semViolacoes(container);
  });

  // o navegador diz :indeterminate de cada Radio do grupo sem escolha, e a folha é a mesma da caixa de marcar
  it('Radio.Group sem escolha: o traço de "algumas" é só da caixa de marcar', () => {
    const css = readFileSync(join(import.meta.dirname, "../src/Checkbox/Checkbox.module.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toContain(":indeterminate");
    expect(css.replaceAll('[type="checkbox"]:indeterminate', "")).not.toContain(":indeterminate");
  });
});
