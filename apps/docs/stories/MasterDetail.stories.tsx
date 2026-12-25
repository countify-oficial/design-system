import { Button, Card, EmptyState, Group, MasterDetail, NavLink, PageHeader, RecordList, SearchInput, Text, TextInput, Title } from "@countify-oficial/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

const meta = { title: "Layout/MasterDetail", component: MasterDetail, args: { list: null, opened: false, onBack: () => undefined } } satisfies Meta<typeof MasterDetail>;
export default meta;
type Story = StoryObj<typeof meta>;

const lojas = [["Lume Jardins", "Fortaleza · CE"], ["Lume Bosque", "Belém · PA"], ["Farol Centro", "Ribeirão Preto · SP"]] as const;

function Lojas() {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <MasterDetail
      opened={aberta !== null}
      onBack={() => setAberta(null)}
      backLabel="Lojas"
      title={aberta}
      actions={<Button variant="outline" size="sm">Editar</Button>}
      list={
        <>
          <PageHeader title="Lojas" />
          <Card>
            {lojas.map(([nome, cidade]) => <NavLink key={nome} component="button" label={nome} description={cidade} active={nome === aberta} onClick={() => setAberta(nome)} />)}
          </Card>
        </>
      }
    >
      <Card>{aberta ? <TextInput key={aberta} label="Nome" variant="outline" defaultValue={aberta} /> : <EmptyState title="Escolha uma loja" />}</Card>
    </MasterDetail>
  );
}
export const Padrao: Story = { name: "Lado a lado; abaixo de 600, um de cada vez", render: () => <Lojas /> };

function ComCabecalho() {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <MasterDetail
      opened={aberta !== null}
      onBack={() => setAberta(null)}
      backLabel="Lojas"
      title={aberta}
      actions={<Button variant="outline" size="sm">Editar</Button>}
      listHeader={<><SearchInput aria-label="Buscar loja" placeholder="Buscar loja" /><Button>Nova</Button></>}
      list={<Card>{lojas.map(([nome, cidade]) => <NavLink key={nome} component="button" label={nome} description={cidade} active={nome === aberta} onClick={() => setAberta(nome)} />)}</Card>}
    >
      <Card>{aberta ? <TextInput key={aberta} label="Nome" variant="outline" defaultValue={aberta} /> : <EmptyState title="Escolha uma loja" />}</Card>
    </MasterDetail>
  );
}
export const ComListHeader: Story = { name: "Com listHeader: busca e botão acima da lista; os cartões começam juntos", render: () => <ComCabecalho /> };

function Painel() {
  const [aberta, setAberta] = useState<string | null>(null);
  const [nome, cidade] = lojas.find(([n]) => n === aberta) ?? lojas[0];
  return (
    <MasterDetail
      variant="panel"
      opened={aberta !== null}
      onBack={() => setAberta(null)}
      backLabel="Lojas"
      title={nome}
      detailKey={nome}
      detailLabel={nome}
      listHeader={<SearchInput aria-label="Buscar loja" placeholder="Buscar loja" />}
      list={<RecordList aria-label="Lojas" active={nome} onOpen={setAberta} groups={[{ id: "todas", items: lojas.map(([n, c]) => ({ id: n, title: n, description: c })) }]} />}
      listFooter={<Text size="sm">{`${lojas.length} lojas`}</Text>}
      footer={<Group justify="flex-end"><Button size="sm">Conferir</Button></Group>}
    >
      <Title order={2} size="section">{nome}</Title>
      <Text color="text2">{cidade}</Text>
    </MasterDetail>
  );
}
export const EmPainel: Story = { name: "Painel (panel): num cartão só, até a base da janela, com o total embaixo da lista e a barra embaixo do item", render: () => <Painel /> };
