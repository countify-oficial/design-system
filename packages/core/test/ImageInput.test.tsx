import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ImageInput, reduceImage } from "../src";
import { semViolacoes } from "./setup";

const foto = (nome = "a.png", tipo = "image/png") => new File(["x"], nome, { type: tipo });
const lista = (...arquivos: File[]) => Object.assign(arquivos, { item: (i: number) => arquivos[i] ?? null }) as unknown as FileList;

describe("ImageInput", () => {
  it("vazio: o botão leva o nome do rótulo e abre a escolha (sem capture); o arquivo escolhido vai ao onChange", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { container } = render(<ImageInput label="Foto do produto" value={null} onChange={aoMudar} />);
    const botao = screen.getByRole("button", { name: "Foto do produto" });
    expect(botao.textContent).toBe("Foto");
    expect(screen.getByRole("group", { name: "Foto do produto" })).toBeTruthy();
    const campo = container.querySelector<HTMLInputElement>("input[type=file]");
    expect(campo?.accept).toBe("image/jpeg,image/png,image/webp,image/heic");
    expect(campo?.hasAttribute("capture")).toBe(false);
    const clique = vi.spyOn(campo as HTMLInputElement, "click");
    await user.click(botao);
    expect(clique).toHaveBeenCalled();
    await user.upload(campo as HTMLInputElement, foto());
    expect(aoMudar).toHaveBeenCalledWith(expect.objectContaining({ name: "a.png" }));
    await semViolacoes(container);
  });

  it("arrastar e colar: entra a primeira imagem aceita; o resto é ignorado", () => {
    const aoMudar = vi.fn();
    render(<ImageInput label="Foto" value={null} onChange={aoMudar} />);
    const grupo = screen.getByRole("group", { name: "Foto" });
    fireEvent.drop(grupo, { dataTransfer: { types: ["Files"], files: lista(foto("n.pdf", "application/pdf")) } });
    expect(aoMudar).not.toHaveBeenCalled();
    fireEvent.drop(grupo, { dataTransfer: { types: ["Files"], files: lista(foto("n.pdf", "application/pdf"), foto("b.webp", "image/webp")) } });
    expect(aoMudar).toHaveBeenLastCalledWith(expect.objectContaining({ name: "b.webp" }));
    fireEvent.paste(screen.getByRole("button", { name: "Foto" }), { clipboardData: { files: lista(foto("c.jpg", "image/jpeg")) } });
    expect(aoMudar).toHaveBeenLastCalledWith(expect.objectContaining({ name: "c.jpg" }));
  });

  it("com foto: a imagem, Trocar e Remover; enviando: a barra e os botões parados; erro: Tentar de novo", async () => {
    const aoMudar = vi.fn();
    const deNovo = vi.fn();
    const { container, rerender } = render(<ImageInput label="Foto" value="/a.png" onChange={aoMudar} />);
    expect(screen.getByRole("img", { name: "Foto" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Remover" }));
    expect(aoMudar).toHaveBeenCalledWith(null);
    expect(screen.getByRole("button", { name: "Trocar" })).toBeTruthy();
    await semViolacoes(container);

    rerender(<ImageInput label="Foto" value="/a.png" onChange={aoMudar} status="uploading" progress={40} />);
    expect(screen.getByRole("progressbar", { name: "enviando, 40%" }).getAttribute("aria-valuenow")).toBe("40");
    expect(screen.getByRole("button", { name: "Trocar" })).toHaveProperty("disabled", true);
    fireEvent.drop(screen.getByRole("group"), { dataTransfer: { types: ["Files"], files: lista(foto()) } });
    expect(aoMudar).toHaveBeenCalledTimes(1);

    rerender(<ImageInput label="Foto" value="/a.png" onChange={aoMudar} status="error" error="Não enviou" onRetry={deNovo} />);
    expect(screen.getByRole("group").hasAttribute("data-error")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(deNovo).toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Não enviou");
  });

  it("só leitura: a foto, sem botões", () => {
    const { rerender } = render(<ImageInput label="Foto" value="/a.png" onChange={() => undefined} readOnly />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ImageInput label="Foto" value={null} onChange={() => undefined} readOnly />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("reduceImage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("o maior lado em maxSide e a miniatura em thumbSide; sem WebP no navegador, JPEG com fundo branco", async () => {
    const fechar = vi.fn();
    vi.stubGlobal("createImageBitmap", vi.fn(() => Promise.resolve({ width: 4000, height: 3000, close: fechar })));
    const pintado: string[] = [];
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function () {
      return { set fillStyle(v: string) { pintado.push(v); }, fillRect: () => undefined, drawImage: () => undefined } as never;
    });
    // como o Safari: pedido de WebP volta PNG
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (this: HTMLCanvasElement, ok: BlobCallback, tipo?: string) {
      ok(new Blob([`${String(this.width)}x${String(this.height)}`], { type: tipo === "image/webp" ? "image/png" : (tipo ?? "image/png") }));
    });
    const r = await reduceImage(new Blob(), { maxSide: 1600, thumbSide: 400 });
    expect([r.width, r.height]).toEqual([1600, 1200]);
    expect(r.image.type).toBe("image/jpeg");
    expect(await r.thumb.text()).toBe("400x300");
    expect(pintado).toEqual(["#ffffff", "#ffffff"]);
    expect(fechar).toHaveBeenCalled();
  });
});
