import type { ColorRole } from "@countify-oficial/tokens";

/** O tipo de um arquivo, para o ícone (FileIcon) e a cor dele. */
export type FileKind = "document" | "spreadsheet" | "pdf" | "image" | "xml" | "archive" | "file";

/** Cor de cada tipo (protótipo aprovado em 04/12/2026): XML accent, PDF down, planilha up, imagem warn, o resto texto 2. */
export const fileKindColors: Record<FileKind, ColorRole> = {
  xml: "accent",
  pdf: "down",
  spreadsheet: "up",
  image: "warn",
  document: "text2",
  archive: "text2",
  file: "text2",
};

const porExtensao: Record<string, FileKind> = {};
const listas: [FileKind, string][] = [
  ["pdf", "pdf"],
  ["xml", "xml"],
  ["spreadsheet", "xls xlsx xlsm csv ods numbers"],
  ["image", "jpg jpeg png gif webp svg heic bmp tif tiff avif"],
  ["archive", "zip rar 7z tar gz tgz"],
  ["document", "doc docx odt rtf txt md pages"],
];
for (const [kind, exts] of listas) for (const e of exts.split(" ")) porExtensao[e] = kind;

function porMime(mime: string): FileKind {
  if (mime === "application/pdf") return "pdf";
  if (mime.endsWith("/xml") || mime.endsWith("+xml")) return mime === "image/svg+xml" ? "image" : "xml";
  if (mime.startsWith("image/")) return "image";
  if (/spreadsheet|ms-excel|text\/csv/.test(mime)) return "spreadsheet";
  if (/zip|compressed|x-tar|gzip|x-7z|x-rar/.test(mime)) return "archive";
  if (/msword|wordprocessing|opendocument\.text|text\/plain|rtf/.test(mime)) return "document";
  return "file";
}

/**
 * O tipo e a extensão de um arquivo, pelo nome ("NFe-48392.xml" ou só ".xml") e, sem extensão conhecida, pelo tipo
 * MIME. A extensão volta sem o ponto e em minúsculas ("" quando o nome não tem). Só conta como extensão o fim curto
 * depois do último ponto: até 5 letras ou números, com ao menos uma letra (ou uma das conhecidas, como .numbers); "Relatório v1.2 final" e "NF 48.392" não têm.
 */
export function fileKind(name = "", mime = ""): { kind: FileKind; extension: string } {
  const fim = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? "";
  // as conhecidas valem com qualquer tamanho (.numbers)
  const extension = Object.hasOwn(porExtensao, fim) || (fim.length <= 5 && /[a-z]/.test(fim)) ? fim : "";
  const kind = (Object.hasOwn(porExtensao, extension) ? porExtensao[extension] : undefined) ?? porMime(mime.toLowerCase());
  return { kind, extension };
}

/** O arquivo bate com um dos tipos ("image/*", "image/png", ".csv"). Vazio aceita tudo. */
export function matchesAccept(file: { name: string; type: string }, accept: string[] | undefined): boolean {
  if (!accept || accept.length === 0) return true;
  const nome = file.name.toLowerCase();
  const tipo = file.type.toLowerCase();
  return accept.some((a) => {
    const t = a.trim().toLowerCase();
    if (t.startsWith(".")) return nome.endsWith(t);
    if (t.endsWith("/*")) return tipo.startsWith(t.slice(0, -1));
    return tipo === t;
  });
}
