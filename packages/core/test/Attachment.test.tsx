import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Attachment, Badge, FileIcon } from "../src";
import { semViolacoes } from "./setup";

describe("FileIcon", () => {
  it("tipo e cor pela extensão, pelo MIME sem extensão; decorativo sem label; o sm não escreve a extensão", () => {
    const { container } = render(
      <>
        <FileIcon name="NFe-48392.xml" />
        <FileIcon name="DANFE.PDF" size="lg" />
        <FileIcon name="itens-da-nota.xlsx" size="sm" />
        <FileIcon name="foto" type="image/jpeg" />
        <FileIcon name=".zip" />
        <FileIcon name="LEIAME" label="Arquivo" />
      </>,
    );
    const icones = [...container.children] as HTMLElement[];
    expect(icones.map((i) => [i.dataset["kind"], i.textContent])).toEqual([
      ["xml", "xml"], ["pdf", "pdf"], ["spreadsheet", ""], ["image", ""], ["archive", "zip"], ["file", ""],
    ]);
    expect(icones.map((i) => i.style.getPropertyValue("--file-icon-c"))).toEqual([
      "var(--cf-color-accent)", "var(--cf-color-down)", "var(--cf-color-up)", "var(--cf-color-warn)", "var(--cf-color-text2)", "var(--cf-color-text2)",
    ]);
    expect(icones[0]?.getAttribute("aria-hidden")).toBe("true");
    expect(icones[1]?.dataset["size"]).toBe("lg");
    expect(screen.getByRole("img", { name: "Arquivo" })).toBeTruthy();
  });
});

describe("Attachment", () => {
  it("lista: nome, tamanho em pt-BR, texto livre, enviando com a barra, erro avisado e botões com o nome do arquivo", async () => {
    const tirar = vi.fn();
    const cancelar = vi.fn();
    const baixar = vi.fn();
    const { container } = render(
      <Attachment.Group aria-label="Anexos da nota">
        <Attachment name="NFe-48392.xml" size={18 * 1024} description={<Badge variant="dot" color="up">Validado na SEFAZ</Badge>} onDownload={baixar} onRemove={tirar} />
        <Attachment name="DANFE-48392.pdf" size={212 * 1024} status="uploading" progress={60} onCancel={cancelar} />
        <Attachment name="foto-da-avaria.jpg" size={14.2 * 1024 * 1024} status="error" error="Acima do limite de 10 MB" onRemove={tirar} />
      </Attachment.Group>,
    );
    const itens = screen.getAllByRole("listitem");
    expect(itens).toHaveLength(3);
    // a situação vem em linha própria, embaixo do tamanho
    const linhas = (li: HTMLElement | undefined) => [...(li?.querySelector("span[id]")?.parentElement?.children ?? [])].map((e) => e.textContent);
    expect(linhas(itens[0])).toEqual(["NFe-48392.xml", "18 KB", "Validado na SEFAZ"]);
    expect(linhas(itens[1])).toEqual(["DANFE-48392.pdf", "212 KB · enviando, 60%", ""]);
    expect(linhas(itens[2])).toEqual(["foto-da-avaria.jpg", "14,2 MB", "Acima do limite de 10 MB"]);
    const barra = screen.getByRole("progressbar", { name: "DANFE-48392.pdf" });
    expect(barra.getAttribute("aria-valuenow")).toBe("60");
    expect(itens[2]?.textContent).toContain("14,2 MB");
    expect(screen.getByRole("alert").textContent).toBe("Acima do limite de 10 MB");
    expect(itens[2]?.dataset["status"]).toBe("error");
    fireEvent.click(screen.getByRole("button", { name: "Baixar NFe-48392.xml" }));
    fireEvent.click(screen.getByRole("button", { name: "Remover foto-da-avaria.jpg" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar o envio de DANFE-48392.pdf" }));
    expect([baixar.mock.calls.length, tirar.mock.calls.length, cancelar.mock.calls.length]).toEqual([1, 1, 1]);
    await semViolacoes(container);
  });

  it("description em texto também ganha linha própria (parte description da Styles API)", () => {
    render(<Attachment name="certidoes.zip" size={4.1 * 1024 * 1024} description="vence em 15/01/2027" classNames={{ description: "situacao" }} />);
    const situacao = screen.getByText("vence em 15/01/2027");
    expect(situacao.className).toContain("situacao");
    expect(screen.getByText("4,1 MB")).not.toBe(situacao);
  });

  it("sozinho é div; o nome vira link com href ou botão com onOpen", async () => {
    const abrir = vi.fn();
    const { container } = render(
      <>
        <Attachment name="contrato.pdf" href="/arquivos/contrato.pdf" />
        <Attachment name="boleto.pdf" onOpen={abrir} actions={<button type="button">Mais</button>} />
      </>,
    );
    expect(container.firstElementChild?.tagName).toBe("DIV");
    expect(screen.getByRole("link", { name: "contrato.pdf" }).getAttribute("href")).toBe("/arquivos/contrato.pdf");
    fireEvent.click(screen.getByRole("button", { name: "boleto.pdf" }));
    expect(abrir).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Mais" })).toBeTruthy();
    await semViolacoes(container);
  });
});
