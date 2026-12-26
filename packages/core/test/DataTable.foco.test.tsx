import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useState } from "react";
import { describe, expect, it } from "vitest";
import { Button, DataTable, Modal, type DataTableColumn, type DataTableProps } from "../src";

interface Loja { id: string; nome: string }
const lojas: Loja[] = ["Jardins", "Centro", "Orla", "Norte"].map((nome, i) => ({ id: String(i + 1), nome }));
const colunas: DataTableColumn<Loja>[] = [{ key: "nome", title: "Loja" }];
const caixa = (nome: string) => screen.getByRole("checkbox", { name: `Selecionar ${nome}` });
const barraSumiu = () => waitFor(() => expect(screen.queryByRole("toolbar")).toBeNull());

interface Partes { ids: string[]; sair: (ids: string[]) => void; desmarcar: () => void; carregar: (sim: boolean) => void; sairEDesmarcar: (ids: string[]) => void }
let tela: Partes;
function Tela({ marcadas, acoes, ...resto }: { marcadas: string[]; acoes: (p: Partes) => DataTableProps<Loja>["actions"] } & Partial<DataTableProps<Loja>>) {
  const [linhas, setLinhas] = useState(lojas);
  const [ids, setIds] = useState(marcadas);
  const [carregando, setCarregando] = useState(false);
  const partes: Partes = {
    ids,
    sair: (saem) => setLinhas((l) => l.filter((x) => !saem.includes(x.id))),
    desmarcar: () => setIds([]),
    carregar: setCarregando,
    sairEDesmarcar: (saem) => {
      partes.sair(saem);
      partes.desmarcar();
    },
  };
  useEffect(() => {
    tela = partes;
  });
  return <DataTable columns={colunas} rows={linhas} getRowId={(l) => l.id} selectable selectedIds={ids} onSelectedIdsChange={setIds} loading={carregando} actions={acoes(partes)} {...resto} />;
}
const agir = async (nome = "Mover") => {
  const user = userEvent.setup();
  act(() => screen.getByRole("button", { name: nome }).focus());
  await user.keyboard("{Enter}");
};

describe("DataTable: o foco depois da ação da barra", () => {
  it("a ação desmarca: o foco volta à primeira linha que estava marcada", async () => {
    render(<Tela marcadas={["3", "2"]} acoes={(p) => <Button onClick={p.desmarcar}>Mover</Button>} />);
    await agir();
    await barraSumiu();
    expect(document.activeElement).toBe(caixa("Centro"));
  });

  it("as linhas saem com a ação: quem ficou no lugar da primeira recebe o foco, ou a última que restou", async () => {
    const { unmount } = render(<Tela marcadas={["2"]} acoes={(p) => <Button onClick={() => p.sairEDesmarcar(["2"])}>Mover</Button>} />);
    await agir();
    await barraSumiu();
    expect(document.activeElement).toBe(caixa("Orla"));
    unmount();
    render(<Tela marcadas={["4"]} acoes={(p) => <Button onClick={() => p.sairEDesmarcar(["4"])}>Mover</Button>} />);
    await agir();
    await barraSumiu();
    expect(document.activeElement).toBe(caixa("Orla"));
  });

  it("a linha sai só depois, quando os dados chegam: o foco passa a quem ficou no lugar", async () => {
    render(<Tela marcadas={["2"]} acoes={(p) => <Button onClick={p.desmarcar}>Mover</Button>} />);
    await agir();
    await barraSumiu();
    act(() => tela.sair(["2"]));
    expect(document.activeElement).toBe(caixa("Orla"));
  });

  it("carregando, espera as linhas voltarem, em vez de ir para o cabeçalho", async () => {
    const carregar = (p: Partes) => () => {
      p.desmarcar();
      p.carregar(true);
    };
    render(<Tela marcadas={["2"]} acoes={(p) => <Button onClick={carregar(p)}>Mover</Button>} columns={[{ key: "nome", title: "Loja", sortable: true }]} />);
    await agir();
    await barraSumiu();
    act(() => tela.carregar(false));
    expect(document.activeElement).toBe(caixa("Centro"));
  });

  it("o botão que só existe com linha marcada some com a ação: o foco volta à linha", async () => {
    render(<Tela marcadas={["2"]} acoes={(p) => p.ids.length > 0 && <Button onClick={p.desmarcar}>Mover</Button>} />);
    await agir();
    await barraSumiu();
    expect(document.activeElement).toBe(caixa("Centro"));
  });

  it.each([
    ["dentro da barra, e o botão continua lá", true, false],
    ["dentro da barra, e o botão some", true, true],
    ["fora da barra, e o botão continua lá", false, false],
    ["fora da barra, e o botão some", false, true],
  ])("com janela de confirmação %s", async (_, dentro, some) => {
    function ComJanela() {
      const [aberta, setAberta] = useState(false);
      const confirmar = () => {
        tela.desmarcar();
        setAberta(false);
      };
      const janela = <Modal opened={aberta} onClose={() => setAberta(false)} title="Mover?"><Button onClick={confirmar}>Confirmar</Button></Modal>;
      return (
        <>
          <Tela marcadas={["2"]} acoes={(p) => <>{(!some || p.ids.length > 0) && <Button onClick={() => setAberta(true)}>Mover</Button>}{dentro && janela}</>} />
          {!dentro && janela}
        </>
      );
    }
    render(<ComJanela />);
    await agir();
    await screen.findByRole("dialog");
    await agir("Confirmar");
    await barraSumiu();
    expect(document.activeElement).toBe(caixa("Centro"));
  });

  it("a janela fecha depois de a barra começar a sair: o foco não se perde com ela", async () => {
    render(<Tela marcadas={["2"]} acoes={() => <Button>Mover</Button>} />);
    const botao = screen.getByRole("button", { name: "Mover" });
    act(() => tela.desmarcar());
    act(() => botao.focus());
    await barraSumiu();
    expect(document.activeElement).toBe(caixa("Centro"));
  });

  it("sem linha nenhuma, vai para a moldura da tabela", async () => {
    render(<Tela marcadas={["1"]} acoes={(p) => <Button onClick={() => p.sairEDesmarcar(["1", "2", "3", "4"])}>Mover</Button>} />);
    await agir();
    await barraSumiu();
    expect(document.activeElement).toBe(screen.getByRole("table").closest("[tabindex]"));
  });

  it("não puxa de volta quem já saiu: clicou fora, ou foi à busca e saiu dela", async () => {
    const user = userEvent.setup();
    render(<><p>Texto</p><input aria-label="Buscar" /><Tela marcadas={["2"]} acoes={(p) => <Button onClick={p.desmarcar}>Mover</Button>} /></>);
    await agir();
    await barraSumiu();
    await user.click(screen.getByText("Texto"));
    act(() => tela.sair(["2"]));
    expect(document.activeElement).toBe(document.body);

    await user.click(caixa("Orla"));
    await agir();
    await barraSumiu();
    const busca = screen.getByRole("textbox", { name: "Buscar" });
    act(() => busca.focus());
    act(() => tela.sair(["3"]));
    act(() => busca.blur());
    act(() => tela.sair([]));
    expect(document.activeElement).toBe(document.body);
  });

  it("não puxa o foco de quem está em outro lugar", async () => {
    render(<><input aria-label="Buscar" /><Tela marcadas={["2", "3"]} acoes={(p) => <Button onClick={p.desmarcar}>Mover</Button>} /></>);
    // desmarca pela própria caixa, a última de todas
    const user = userEvent.setup();
    await user.click(caixa("Centro"));
    await user.click(caixa("Orla"));
    await barraSumiu();
    expect(document.activeElement).toBe(caixa("Orla"));
    // depois da ação, a pessoa foi para a busca: a linha que sai não a tira de lá
    await user.click(caixa("Centro"));
    await agir();
    act(() => screen.getByRole("textbox", { name: "Buscar" }).focus());
    act(() => tela.sair(["2"]));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Buscar" }));
  });
});
