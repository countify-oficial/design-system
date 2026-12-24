import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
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
    expect(campo?.accept).toBe("image/jpeg,image/png,image/webp");
    expect(campo?.hasAttribute("capture")).toBe(false);
    const clique = vi.spyOn(campo as HTMLInputElement, "click");
    await user.click(botao);
    expect(clique).toHaveBeenCalled();
    await user.upload(campo as HTMLInputElement, foto());
    expect(aoMudar).toHaveBeenCalledWith(expect.objectContaining({ name: "a.png" }));
    await semViolacoes(container);
  });

  it("arrastar e colar: entra a primeira imagem aceita; o resto é ignorado; nenhuma aceita vai ao onReject", () => {
    const aoMudar = vi.fn();
    const aoRecusar = vi.fn();
    render(<ImageInput label="Foto" value={null} onChange={aoMudar} onReject={aoRecusar} />);
    const grupo = screen.getByRole("group", { name: "Foto" });
    fireEvent.drop(grupo, { dataTransfer: { types: ["Files"], files: lista(foto("n.pdf", "application/pdf")) } });
    expect(aoMudar).not.toHaveBeenCalled();
    expect(aoRecusar).toHaveBeenCalledWith(expect.objectContaining({ name: "n.pdf" }));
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
    fireEvent.click(screen.getByRole("button", { name: "Remover Foto" }));
    expect(aoMudar).toHaveBeenCalledWith(null);
    expect(screen.getByRole("button", { name: "Trocar Foto" }).textContent).toBe("Trocar");
    await semViolacoes(container);

    rerender(<ImageInput label="Foto" value="/a.png" onChange={aoMudar} status="uploading" progress={40} />);
    expect(screen.getByRole("progressbar", { name: "enviando, 40%" }).getAttribute("aria-valuenow")).toBe("40");
    // parado, mas com o foco (aria-disabled): o clique não faz nada
    const trocar = screen.getByRole("button", { name: "Trocar Foto" });
    expect(trocar.getAttribute("aria-disabled")).toBe("true");
    expect(trocar).toHaveProperty("disabled", false);
    fireEvent.click(screen.getByRole("button", { name: "Remover Foto" }));
    expect(aoMudar).toHaveBeenCalledTimes(1);
    fireEvent.drop(screen.getByRole("group"), { dataTransfer: { types: ["Files"], files: lista(foto()) } });
    expect(aoMudar).toHaveBeenCalledTimes(1);

    rerender(<ImageInput label="Foto" value="/a.png" onChange={aoMudar} status="error" error="Não enviou" onRetry={deNovo} />);
    expect(screen.getByRole("group").hasAttribute("data-error")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(deNovo).toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("Não enviou");
  });

  it("erro sem texto do app: a mensagem padrão, anunciada; erro em JSX marca data-error sem virar texto", () => {
    const { rerender } = render(<ImageInput label="Foto" value={null} onChange={() => undefined} status="error" />);
    expect(screen.getByRole("alert").textContent).toBe("Não foi possível enviar");
    expect(screen.getByRole("group").getAttribute("data-error")).toBe("true");
    rerender(<ImageInput label="Foto" value={null} onChange={() => undefined} error={<b>Grande demais</b>} />);
    expect(screen.getByRole("group").getAttribute("data-error")).toBe("true");
  });

  it("o foco fica no componente: a primeira foto passa ao Trocar; Remover passa ao + Foto; enviando, o + Foto fica parado com o foco", async () => {
    const user = userEvent.setup();
    let enviar: (url: string) => void = () => undefined;
    function Campo() {
      const [url, setUrl] = useState<string | null>(null);
      const [enviando, setEnviando] = useState(false);
      enviar = (u) => {
        setEnviando(false);
        setUrl(u);
      };
      return <ImageInput label="Foto" value={url} status={enviando ? "uploading" : "done"} progress={30} onChange={(f) => (f ? setEnviando(true) : setUrl(null))} />;
    }
    const { container } = render(<Campo />);
    const adicionar = screen.getByRole("button", { name: "Foto" });
    // a janela de arquivos não tira o foco do botão (o user.upload clicaria no campo escondido)
    adicionar.focus();
    fireEvent.change(container.querySelector("input[type=file]") as HTMLInputElement, { target: { files: lista(foto()) } });
    // enviando, sem foto ainda: o + Foto continua com o foco, parado
    expect(document.activeElement).toBe(adicionar);
    expect(adicionar.getAttribute("aria-disabled")).toBe("true");
    act(() => enviar("/a.png"));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Trocar Foto" }));
    await user.click(screen.getByRole("button", { name: "Remover Foto" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Foto" }));
  });

  it("classNames do rótulo, como no InputBase", () => {
    render(<ImageInput label="Foto" value={null} onChange={() => undefined} classNames={{ label: "meu-rotulo", group: "meu-grupo" }} />);
    expect(screen.getByText("Foto", { selector: "label" }).classList.contains("meu-rotulo")).toBe(true);
    expect(screen.getByRole("group").classList.contains("meu-grupo")).toBe(true);
  });

  it("só leitura: a foto, sem botões", () => {
    const { rerender } = render(<ImageInput label="Foto" value="/a.png" onChange={() => undefined} readOnly />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ImageInput label="Foto" value={null} onChange={() => undefined} readOnly />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("ImageInput compact", () => {
  it("vazio: a miniatura tem o nome do rótulo e abre a escolha; a primeira foto mantém o foco nela, agora \"Ver …\"", async () => {
    const user = userEvent.setup();
    function Campo() {
      const [url, setUrl] = useState<string | null>(null);
      return <ImageInput compact label="Foto do produto" value={url} onChange={(f) => setUrl(f ? "/a.png" : null)} />;
    }
    const { container } = render(<Campo />);
    // o rótulo não aparece: é só o nome da miniatura
    expect(container.querySelector("label")).toBeNull();
    const miniatura = screen.getByRole("button", { name: "Foto do produto" });
    const campo = container.querySelector<HTMLInputElement>("input[type=file]") as HTMLInputElement;
    const clique = vi.spyOn(campo, "click");
    await user.click(miniatura);
    expect(clique).toHaveBeenCalled();
    await semViolacoes(container);
    miniatura.focus();
    fireEvent.change(campo, { target: { files: lista(foto()) } });
    expect(screen.getByRole("button", { name: "Ver Foto do produto" })).toBe(miniatura);
    expect(document.activeElement).toBe(miniatura);
    expect(screen.queryByRole("dialog")).toBeNull();
    await semViolacoes(container);
  });

  it("com foto: abre a janela com a foto grande, Trocar e Remover; fechar devolve o foco à miniatura", async () => {
    const user = userEvent.setup();
    const aoMudar = vi.fn();
    const { baseElement } = render(<ImageInput compact label="Foto do produto" value="/a.png" onChange={aoMudar} />);
    const miniatura = screen.getByRole("button", { name: "Ver Foto do produto" });
    await user.click(miniatura);
    const janela = screen.getByRole("dialog", { name: "Foto do produto" });
    expect(within(janela).getByRole("group", { name: "Foto do produto" })).toBeTruthy();
    expect(within(janela).getByRole("img", { name: "Foto do produto" })).toBeTruthy();
    // o rótulo não se repete dentro da janela
    expect(janela.querySelector("label")).toBeNull();
    await semViolacoes(baseElement);
    const campos = baseElement.querySelectorAll<HTMLInputElement>("input[type=file]");
    const clique = vi.spyOn(campos[campos.length - 1] as HTMLInputElement, "click");
    await user.click(within(janela).getByRole("button", { name: "Trocar Foto do produto" }));
    expect(clique).toHaveBeenCalled();
    // soltar e colar na janela entram uma vez só (o portal não leva o evento à miniatura)
    fireEvent.drop(within(janela).getByRole("group"), { dataTransfer: { types: ["Files"], files: lista(foto("d.png")) } });
    fireEvent.paste(within(janela).getByRole("button", { name: "Trocar Foto do produto" }), { clipboardData: { files: lista(foto("e.png")) } });
    expect(aoMudar.mock.calls.map(([f]) => (f as File).name)).toEqual(["d.png", "e.png"]);
    await user.click(within(janela).getByRole("button", { name: "Remover Foto do produto" }));
    expect(aoMudar).toHaveBeenCalledWith(null);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(miniatura);
  });

  it("Remover na janela: o foco passa ao + Foto dela, que leva o nome do campo", async () => {
    const user = userEvent.setup();
    function Campo() {
      const [url, setUrl] = useState<string | null>("/a.png");
      return <ImageInput compact label="Foto do produto" value={url} onChange={(f) => setUrl(f ? "/b.png" : null)} />;
    }
    render(<Campo />);
    await user.click(screen.getByRole("button", { name: "Ver Foto do produto" }));
    const janela = screen.getByRole("dialog", { name: "Foto do produto" });
    await user.click(within(janela).getByRole("button", { name: "Remover Foto do produto" }));
    expect(document.activeElement).toBe(within(janela).getByRole("button", { name: "Foto do produto" }));
  });

  it("só leitura: vazio, o ícone sem botão; com foto, a janela sem Trocar nem Remover", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<ImageInput compact label="Foto" value={null} onChange={() => undefined} readOnly />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ImageInput compact label="Foto" value="/a.png" onChange={() => undefined} readOnly />);
    await user.click(screen.getByRole("button", { name: "Ver Foto" }));
    const janela = screen.getByRole("dialog", { name: "Foto" });
    expect(within(janela).getByRole("img", { name: "Foto" })).toBeTruthy();
    expect(within(janela).queryByRole("button", { name: /Trocar|Remover/ })).toBeNull();
  });

  it("erro: borda na miniatura, anunciado e ligado a ela; na janela, o texto aparece", async () => {
    const user = userEvent.setup();
    const { container, baseElement } = render(<ImageInput compact label="Foto" description="Fundo branco" value="/a.png" onChange={() => undefined} error="Grande demais" />);
    const miniatura = screen.getByRole("button", { name: "Ver Foto" });
    expect(container.firstElementChild?.getAttribute("data-error")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Grande demais");
    expect(miniatura.getAttribute("aria-describedby")?.split(" ").map((id) => document.getElementById(id)?.textContent)).toEqual(["Fundo branco", "Grande demais"]);
    await semViolacoes(container);
    await user.click(miniatura);
    const janela = screen.getByRole("dialog", { name: "Foto" });
    expect(within(janela).getByRole("alert").textContent).toBe("Grande demais");
    expect(within(janela).getByText("Fundo branco")).toBeTruthy();
    await semViolacoes(baseElement);
  });

  it("enviando: a barra sobre a miniatura e o botão parado com o foco; arrastar e colar na miniatura", () => {
    const aoMudar = vi.fn();
    const aoRecusar = vi.fn();
    const { container, rerender } = render(<ImageInput compact label="Foto" value={null} onChange={aoMudar} onReject={aoRecusar} />);
    const raiz = container.firstElementChild as HTMLElement;
    fireEvent.drop(raiz, { dataTransfer: { types: ["Files"], files: lista(foto("n.pdf", "application/pdf"), foto("b.webp", "image/webp")) } });
    expect(aoMudar).toHaveBeenLastCalledWith(expect.objectContaining({ name: "b.webp" }));
    fireEvent.drop(raiz, { dataTransfer: { types: ["Files"], files: lista(foto("n.pdf", "application/pdf")) } });
    expect(aoRecusar).toHaveBeenCalledWith(expect.objectContaining({ name: "n.pdf" }));
    // colar só no jsdom: nada da área de transferência do sistema
    fireEvent.paste(screen.getByRole("button", { name: "Foto" }), { clipboardData: { files: lista(foto("c.jpg", "image/jpeg")) } });
    expect(aoMudar).toHaveBeenLastCalledWith(expect.objectContaining({ name: "c.jpg" }));

    rerender(<ImageInput compact label="Foto" value={null} onChange={aoMudar} status="uploading" progress={40} />);
    expect(screen.getByRole("progressbar", { name: "enviando, 40%" })).toBeTruthy();
    const miniatura = screen.getByRole("button", { name: "Foto" });
    expect(miniatura.getAttribute("aria-disabled")).toBe("true");
    expect(miniatura).toHaveProperty("disabled", false);
    fireEvent.drop(raiz, { dataTransfer: { types: ["Files"], files: lista(foto()) } });
    expect(aoMudar).toHaveBeenCalledTimes(2);
  });

  it("classNames da miniatura e da raiz", () => {
    const { container } = render(<ImageInput compact label="Foto" value={null} onChange={() => undefined} className="minha-raiz" classNames={{ thumb: "minha-miniatura" }} />);
    expect(container.firstElementChild?.classList.contains("minha-raiz")).toBe(true);
    expect(screen.getByRole("button", { name: "Foto" }).classList.contains("minha-miniatura")).toBe(true);
  });

  it("compactSize muda o lado da miniatura; sem ele, fica o padrão do CSS", () => {
    const { container, rerender } = render(<ImageInput compact compactSize={72} label="Foto" value={null} onChange={() => undefined} />);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--image-input-compact-size")).toBe("calc(72 * var(--cf-px, 1px))");
    rerender(<ImageInput compact label="Foto" value={null} onChange={() => undefined} />);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--image-input-compact-size")).toBe("");
  });
});

describe("reduceImage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("o maior lado em maxSide e a miniatura em thumbSide; sem WebP no navegador, JPEG com fundo branco", async () => {
    const fechar = vi.fn();
    // como um navegador sem imageOrientation: com as opções, falha; sem elas, abre
    const abrir = vi.fn((_: Blob, opcoes?: object) => (opcoes ? Promise.reject(new TypeError("opção")) : Promise.resolve({ width: 4000, height: 3000, close: fechar })));
    vi.stubGlobal("createImageBitmap", abrir);
    const pintado: string[] = [];
    const fontes: unknown[] = [];
    const telas: HTMLCanvasElement[] = [];
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
      telas.push(this);
      return { set fillStyle(v: string) { pintado.push(v); }, fillRect: () => undefined, drawImage: (f: unknown) => fontes.push(f) } as never;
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
    expect(abrir).toHaveBeenCalledTimes(2);
    // a miniatura sai da imagem já reduzida, e os canvas são zerados depois
    expect(fontes[1]).toBe(telas[0]);
    expect(telas.map((t) => t.width)).toEqual([0, 0]);
    await expect(reduceImage(new Blob(["12345"]), { maxBytes: 4 })).rejects.toThrow("grande demais");
  });
});
