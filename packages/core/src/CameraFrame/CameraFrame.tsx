import { useComponentProps } from "@countify-oficial/provider";
import type { ComponentPropsWithRef, ReactNode, Ref } from "react";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./CameraFrame.module.css";

/** Quanto da imagem à vista a moldura cerca, na largura e na altura. */
const MOLDURA = 0.7;

export interface CameraFrameProps extends StylesApiProps<"root" | "video" | "frame" | "badge">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children"> {
  /** O `<video>`, para o app ligar a câmera (`srcObject`) e ler a imagem. */
  videoRef: Ref<HTMLVideoElement>;
  /** O que a imagem é, para o leitor de tela. Padrão: "Imagem da câmera". */
  label?: string | undefined;
  /** O que a leitura acabou de somar ("+ 1"): aparece no canto e a moldura fica verde. O app põe e tira. */
  badge?: ReactNode;
}

/** A imagem da câmera com a moldura de mira. Só a aparência: ligar, desligar, pedir permissão e ler o código são do app. */
export function CameraFrame(props: CameraFrameProps) {
  const { videoRef, label = "Imagem da câmera", badge, className, style, classNames, styles, ...rest } = useComponentProps("CameraFrame", {}, props);
  const getStyles = useStyles("CameraFrame", classes, { className, style, classNames, styles });
  const leu = badge !== undefined && badge !== null && badge !== false;
  return (
    // por cima de uma imagem, as mesmas cores nos dois modos
    <div data-cf-color-scheme="dark" data-read={leu || undefined} {...rest} {...getStyles("root", { "--camera-frame": `${String(MOLDURA * 100)}%` })}>
      <video ref={videoRef} aria-label={label} autoPlay muted playsInline disablePictureInPicture {...getStyles("video")} />
      <div aria-hidden {...getStyles("frame")} />
      <div role="status" data-cf-color-scheme="light" {...getStyles("badge")}>{badge}</div>
    </div>
  );
}

export interface CameraFrameArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** O pedaço da imagem que a moldura cerca, nos pixels do vídeo: é o que o app recorta para ler. `null` enquanto não há imagem. */
export function cameraFrameArea(video: HTMLVideoElement): CameraFrameArea | null {
  const { videoWidth, videoHeight, clientWidth, clientHeight } = video;
  if (!videoWidth || !videoHeight || !clientWidth || !clientHeight) return null;
  // a imagem cobre a caixa (object-fit: cover): o que passa dela fica cortado, metade de cada lado
  const escala = Math.max(clientWidth / videoWidth, clientHeight / videoHeight);
  const width = Math.round((clientWidth / escala) * MOLDURA);
  const height = Math.round((clientHeight / escala) * MOLDURA);
  return { x: Math.round((videoWidth - width) / 2), y: Math.round((videoHeight - height) / 2), width, height };
}
