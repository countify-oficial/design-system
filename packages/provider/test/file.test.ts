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
  });

  it("bytes em pt-BR, base 1024, uma casa", () => {
    expect([formatBytes(512), formatBytes(18 * 1024), formatBytes(14.2 * 1024 * 1024), formatBytes(3 * 1024 ** 4)]).toEqual(["512 B", "18 KB", "14,2 MB", "3.072 GB"]);
  });
});
