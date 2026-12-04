import { describe, expect, it } from "vitest";
import { fileKind, formatBytes } from "../src";

describe("fileKind e formatBytes", () => {
  it("tipo pela extensão (sem diferenciar maiúsculas), pelo MIME quando não há extensão conhecida, e o resto genérico", () => {
    expect(fileKind("NFe-48392.XML")).toEqual({ kind: "xml", extension: "xml" });
    expect(fileKind(".csv").kind).toBe("spreadsheet");
    expect(fileKind("contrato.docx").kind).toBe("document");
    expect(fileKind("fotos.tar.gz")).toEqual({ kind: "archive", extension: "gz" });
    expect(fileKind("scan", "application/pdf")).toEqual({ kind: "pdf", extension: "" });
    expect(fileKind("logo", "image/svg+xml").kind).toBe("image");
    expect(fileKind("retorno.ret", "text/xml").kind).toBe("xml");
    expect(fileKind("LEIAME")).toEqual({ kind: "file", extension: "" });
    expect(fileKind("orcamento.numbers")).toEqual({ kind: "spreadsheet", extension: "numbers" });
  });

  it("extensão é só o fim curto depois do último ponto: até 5 letras ou números, com ao menos uma letra", () => {
    expect(fileKind("Relatório v1.2 final")).toEqual({ kind: "file", extension: "" });
    expect(fileKind("NF 48.392")).toEqual({ kind: "file", extension: "" });
    expect(fileKind("NF 48.392", "application/pdf")).toEqual({ kind: "pdf", extension: "" });
    expect(fileKind("backup.abcdef")).toEqual({ kind: "file", extension: "" });
    expect(fileKind("arquivo.")).toEqual({ kind: "file", extension: "" });
    expect(fileKind("musica.mp3")).toEqual({ kind: "file", extension: "mp3" });
    expect(fileKind("fotos.7z")).toEqual({ kind: "archive", extension: "7z" });
  });

  it("bytes em pt-BR, base 1024, uma casa", () => {
    expect([formatBytes(512), formatBytes(18 * 1024), formatBytes(14.2 * 1024 * 1024), formatBytes(3 * 1024 ** 4)]).toEqual(["512 B", "18 KB", "14,2 MB", "3.072 GB"]);
  });
});
