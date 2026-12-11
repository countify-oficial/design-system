export interface ReduceImageOptions {
  /** O maior lado da imagem, em px. Padrão: 1600. */
  maxSide?: number | undefined;
  /** O maior lado da miniatura, em px. Padrão: 400. */
  thumbSide?: number | undefined;
  /** De 0 a 1. Padrão: 0,85. */
  quality?: number | undefined;
  /** O maior arquivo que abre, em bytes (uma foto enorme estoura a memória do celular). Padrão: 40 MB. */
  maxBytes?: number | undefined;
}

export interface ReducedImage {
  image: Blob;
  thumb: Blob;
  /** O tamanho de `image`, já reduzida e de pé (a orientação da câmera aplicada). */
  width: number;
  height: number;
}

// sem transparência no JPEG: o fundo vira branco, e não preto
const BRANCO = "#ffffff";

function desenhar(fonte: ImageBitmap | HTMLCanvasElement, lado: number, fundo?: string): HTMLCanvasElement {
  const escala = Math.min(1, lado / Math.max(fonte.width, fonte.height));
  const tela = document.createElement("canvas");
  tela.width = Math.max(1, Math.round(fonte.width * escala));
  tela.height = Math.max(1, Math.round(fonte.height * escala));
  const ctx = tela.getContext("2d");
  if (!ctx) throw new Error("reduceImage: sem canvas 2d");
  if (fundo) {
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, tela.width, tela.height);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(fonte, 0, 0, tela.width, tela.height);
  return tela;
}

// depois do toBlob, o canvas zerado devolve a memória (no iPhone, a soma dos canvas tem limite)
const emBlob = (tela: HTMLCanvasElement, tipo: string, quality: number) =>
  new Promise<Blob | null>((ok) =>
    tela.toBlob((blob) => {
      tela.width = 0;
      tela.height = 0;
      ok(blob);
    }, tipo, quality),
  );

// o navegador gera WebP? (o Safari, não: o toBlob devolve PNG). Pergunta uma vez só
let webp: Promise<boolean> | undefined;
const geraWebp = () => (webp ??= emBlob(document.createElement("canvas"), "image/webp", 1).then((b) => b?.type === "image/webp"));

// o imageOrientation é recente: onde as opções dão erro, abre sem elas
const abrir = (file: Blob) => createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => createImageBitmap(file));

/**
 * Reduz a foto antes de enviar: a imagem com o maior lado em `maxSide` e uma miniatura, em WebP (ou JPEG, onde o
 * navegador não gera WebP, como o Safari). Redesenhar no canvas tira o EXIF (a localização do GPS, o aparelho): rode
 * antes de enviar. Só no navegador; HEIC só abre onde o navegador o lê (Safari): nos outros, a promessa falha. Acima de
 * `maxBytes`, falha antes de abrir.
 */
export async function reduceImage(file: Blob, { maxSide = 1600, thumbSide = 400, quality = 0.85, maxBytes = 40 * 1024 * 1024 }: ReduceImageOptions = {}): Promise<ReducedImage> {
  // shortcut: o limite é pelo tamanho do arquivo, não pelos pixels (abrir já gasta a memória); trocar por resizeWidth quando o Safari o tiver
  if (file.size > maxBytes) throw new Error("reduceImage: arquivo grande demais");
  const tipo = (await geraWebp()) ? "image/webp" : "image/jpeg";
  const fundo = tipo === "image/jpeg" ? BRANCO : undefined;
  const foto = await abrir(file);
  let grande: HTMLCanvasElement;
  try {
    grande = desenhar(foto, maxSide, fundo);
  } finally {
    foto.close();
  }
  const { width, height } = grande;
  // a miniatura sai da já reduzida: menos memória e o mesmo resultado
  const pequena = desenhar(grande, thumbSide, fundo);
  const [image, thumb] = await Promise.all([emBlob(grande, tipo, quality), emBlob(pequena, tipo, quality)]);
  if (!image || !thumb) throw new Error("reduceImage: o navegador não gerou a imagem");
  return { image, thumb, width, height };
}
