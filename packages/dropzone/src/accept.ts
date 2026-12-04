// Quais arquivos entram: tipo (MIME ou extensão), tamanho e quantidade, com o motivo de cada recusa.

import { matchesAccept } from "@countify-oficial/provider";

export type RejectReason = "file-invalid-type" | "file-too-large" | "too-many-files";

export interface FileRejection {
  file: File;
  reasons: RejectReason[];
}

export interface AcceptOptions {
  /** Tipos aceitos: "image/*", "application/pdf", ".csv"… Vazio aceita tudo. */
  accept?: string[] | undefined;
  /** Tamanho máximo de cada arquivo, em bytes. */
  maxSize?: number | undefined;
  /** Quantos arquivos de uma vez. Padrão: sem limite (1 com multiple=false). */
  maxFiles?: number | undefined;
  multiple?: boolean | undefined;
}

/** Separa os aceitos dos recusados (com os motivos). */
export function splitFiles(files: File[], { accept, maxSize, maxFiles, multiple = true }: AcceptOptions): { accepted: File[]; rejected: FileRejection[] } {
  const limite = multiple ? (maxFiles ?? Infinity) : 1;
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  for (const file of files) {
    const reasons: RejectReason[] = [];
    if (!matchesAccept(file, accept)) reasons.push("file-invalid-type");
    if (maxSize !== undefined && file.size > maxSize) reasons.push("file-too-large");
    if (reasons.length === 0 && accepted.length >= limite) reasons.push("too-many-files");
    if (reasons.length) rejected.push({ file, reasons });
    else accepted.push(file);
  }
  return { accepted, rejected };
}

/** "2,5 MB" e o filtro por tipo moram no provider, para o core (Attachment, ImageInput) e o celular usarem os mesmos. */
export { formatBytes, matchesAccept } from "@countify-oficial/provider";
