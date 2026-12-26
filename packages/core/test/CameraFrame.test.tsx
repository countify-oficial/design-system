import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { CameraFrame, cameraFrameArea } from "../src";
import { semViolacoes } from "./setup";

function video(medidas: Record<"videoWidth" | "videoHeight" | "clientWidth" | "clientHeight", number>) {
  const el = document.createElement("video");
  for (const [k, value] of Object.entries(medidas)) Object.defineProperty(el, k, { value });
  return el;
}

describe("CameraFrame", () => {
  it("entrega o vídeo ao app, mudo e dentro da página (o iPhone abriria em tela cheia)", async () => {
    const ref = createRef<HTMLVideoElement>();
    const { container } = render(<CameraFrame videoRef={ref} />);
    expect(screen.getByLabelText("Imagem da câmera")).toBe(ref.current);
    expect(ref.current?.muted).toBe(true);
    expect(ref.current?.hasAttribute("playsinline")).toBe(true);
    await semViolacoes(container);
  });

  it("o que somou aparece, é anunciado e marca a leitura; sem ele, volta a procurar", () => {
    const { container, rerender } = render(<CameraFrame videoRef={null} badge="+ 12" />);
    const raiz = container.firstElementChild;
    expect(screen.getByRole("status").textContent).toBe("+ 12");
    expect(raiz?.hasAttribute("data-read")).toBe(true);
    rerender(<CameraFrame videoRef={null} />);
    expect(screen.getByRole("status").textContent).toBe("");
    expect(raiz?.hasAttribute("data-read")).toBe(false);
  });

  it("texto de fora aparece como texto", () => {
    render(<CameraFrame videoRef={null} badge="<b>1</b>" />);
    expect(screen.getByRole("status").textContent).toBe("<b>1</b>");
  });

  it("cameraFrameArea: 70% do que está à vista, no meio, seja qual for o lado cortado", () => {
    // vídeo deitado: sobram os lados (de 1280, aparecem 1152)
    expect(cameraFrameArea(video({ videoWidth: 1280, videoHeight: 720, clientWidth: 320, clientHeight: 200 }))).toEqual({ x: 237, y: 108, width: 806, height: 504 });
    // celular em pé: sobram o alto e a base (de 1280, aparecem 450)
    expect(cameraFrameArea(video({ videoWidth: 720, videoHeight: 1280, clientWidth: 320, clientHeight: 200 }))).toEqual({ x: 108, y: 483, width: 504, height: 315 });
  });

  it("cameraFrameArea: sem imagem ainda, nada", () => {
    expect(cameraFrameArea(video({ videoWidth: 0, videoHeight: 0, clientWidth: 320, clientHeight: 200 }))).toBeNull();
  });
});
