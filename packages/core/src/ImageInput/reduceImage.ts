export interface ReduceImageOptions {
  /** O maior lado da imagem, em px. Padrão: 1600. */
  maxSide?: number | undefined;
  /** O maior lado da miniatura, em px. Padrão: 400. */
  thumbSide?: number | undefined;
  /** De 0 a 1. Padrão: 0,85. */
  quality?: number | undefined;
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

function desenhar(foto: ImageBitmap, lado: number, fundo?: string): HTMLCanvasElement {
  const escala = Math.min(1, lado / Math.max(foto.width, foto.height));
  const tela = document.createElement("canvas");
  tela.width = Math.max(1, Math.round(foto.width * escala));
  tela.height = Math.max(1, Math.round(foto.height * escala));
  const ctx = tela.getContext("2d");
  if (!ctx) throw new Error("reduceImage: sem canvas 2d");
  if (fundo) {
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, tela.width, tela.height);
  }
  ctx.drawImage(foto, 0, 0, tela.width, tela.height);
  return tela;
}

const emBlob = (tela: HTMLCanvasElement, tipo: string, quality: number) => new Promise<Blob | null>((ok) => tela.toBlob(ok, tipo, quality));

/**
 * Reduz a foto antes de enviar: a imagem com o maior lado em `maxSide` e uma miniatura, em WebP (ou JPEG, onde o
 * navegador não gera WebP, como o Safari). Redesenhar no canvas tira o EXIF (localização, aparelho). Só no navegador;
 * HEIC só abre onde o navegador o lê (Safari): nos outros, a promessa falha.
 */
export async function reduceImage(file: Blob, { maxSide = 1600, thumbSide = 400, quality = 0.85 }: ReduceImageOptions = {}): Promise<ReducedImage> {
  const foto = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    let grande = desenhar(foto, maxSide);
    let tipo = "image/webp";
    let image = await emBlob(grande, tipo, quality);
    // sem suporte, o toBlob devolve PNG
    if (image?.type !== tipo) {
      tipo = "image/jpeg";
      grande = desenhar(foto, maxSide, BRANCO);
      image = await emBlob(grande, tipo, quality);
    }
    const thumb = await emBlob(desenhar(foto, thumbSide, tipo === "image/jpeg" ? BRANCO : undefined), tipo, quality);
    if (!image || !thumb) throw new Error("reduceImage: o navegador não gerou a imagem");
    return { image, thumb, width: grande.width, height: grande.height };
  } finally {
    foto.close();
  }
}
