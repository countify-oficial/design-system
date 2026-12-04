import {
  Anchor, Attachment, Avatar, Bubble, Button, ChatComposer, Group, Message, MessageScroller, Paper, Stack, Trace, type TraceStep,
} from "@countify-oficial/core";
import { useReducedMotion } from "@countify-oficial/hooks";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { fn } from "storybook/test";

const meta = {
  title: "Dados/Conversa",
  component: MessageScroller,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MessageScroller>;
export default meta;
type Story = StoryObj<typeof meta>;

// lojas, metas e arquivo são exemplos
const passos: TraceStep[] = [
  { title: "Consultou as vendas de novembro", status: "done", detail: "12 lojas" },
  { title: "Comparou com as metas do mês", status: "done", detail: "3 abaixo da meta" },
  { title: "Montou a planilha", status: "done", detail: "vendas-nov.xlsx" },
];
const resposta = "Três lojas ficaram abaixo: Centro (82% da meta), Norte (88%) e Shopping (91%). A Centro caiu nas duas últimas semanas.";
const pergunta = "Quais lojas ficaram abaixo da meta em novembro?";

const planilha = (
  <Attachment.Group>
    <Attachment name="vendas-nov.xlsx" size={9216} description="12 lojas" onDownload={fn()} />
  </Attachment.Group>
);

/** A moldura do protótipo: cartão de 520 com a conversa em cima e a caixa de perguntar no pé. */
function Janela({ children }: { children: ReactNode }) {
  return (
    <Paper withBorder style={{ display: "flex", flexDirection: "column", height: 520, maxWidth: 520, overflow: "hidden" }}>
      {children}
    </Paper>
  );
}

const assistente = <Avatar name="Assistente" size="sm" />;

export const Padrao: Story = {
  name: "Padrão (o protótipo)",
  render: () => (
    <Janela>
      <MessageScroller aria-label="Conversa com o assistente" style={{ flex: 1 }}>
        <Message author="Você" time="14:32" side="end">
          <Bubble time="14:32">{pergunta}</Bubble>
        </Message>
        <Message author="Assistente" time="14:32" avatar={assistente}>
          <Trace steps={passos} />
          <Bubble time="14:32">
            Três lojas ficaram abaixo: <b>Centro</b> (82% da meta), <b>Norte</b> (88%) e <b>Shopping</b> (91%). A Centro caiu nas duas últimas semanas.
          </Bubble>
          {planilha}
        </Message>
      </MessageScroller>
      <ChatComposer onSubmit={fn()} onAttach={fn()} />
    </Janela>
  ),
};

interface Item {
  id: number;
  eu: boolean;
  texto: string;
  passos?: TraceStep[];
}

// a conversa começa com as boas-vindas do assistente e sugestões de pergunta, que somem na primeira pergunta
const boasVindas: Item = { id: 0, eu: false, texto: "Olá! Pergunte sobre as vendas, o estoque ou as notas das lojas." };
// curtas: o botão não quebra a linha, e no celular cada uma cabe inteira
const sugestoes = ["Lojas abaixo da meta", "Mais vendido da semana", "Notas sem entrada"];

// a resposta chega aos poucos: os passos andam e depois o texto, palavra por palavra; com "reduzir movimento", tudo de uma vez
export const Respondendo: Story = {
  name: "Resposta chegando aos poucos",
  render: function Render() {
    const reduzir = useReducedMotion();
    const [itens, setItens] = useState<Item[]>([boasVindas]);
    const [chegando, setChegando] = useState(false);
    const timer = useRef<ReturnType<typeof setInterval>>(undefined);
    const parar = () => {
      clearInterval(timer.current);
      setChegando(false);
    };
    useEffect(() => () => clearInterval(timer.current), []);

    const perguntar = (texto: string) => {
      const id = Date.now();
      const palavras = resposta.split(" ");
      // n = quantos passos de tempo já foram: primeiro os passos (o atual em andamento), depois as palavras
      const quadro = (n: number): Item => ({
        id: id + 1,
        eu: false,
        passos: passos.slice(0, n + 1).map((p, i) => (i < n ? p : { title: p.title, status: "running" })),
        texto: palavras.slice(0, Math.max(0, n - passos.length)).join(" "),
      });
      const fim = passos.length + palavras.length;
      setItens((v) => [...v, { id, eu: true, texto }, quadro(reduzir ? fim : 0)]);
      if (reduzir) return;
      setChegando(true);
      let n = 0;
      timer.current = setInterval(() => {
        n += 1;
        setItens((v) => [...v.slice(0, -1), quadro(n)]);
        if (n >= fim) parar();
      }, 250);
    };

    return (
      <Janela>
        <MessageScroller aria-label="Conversa com o assistente" busy={chegando} style={{ flex: 1 }}>
          {itens.map((m) =>
            m.eu ? (
              <Message key={m.id} author="Você" side="end">
                <Bubble>{m.texto}</Bubble>
              </Message>
            ) : (
              <Message key={m.id} author="Assistente" avatar={assistente}>
                {m.passos && <Trace steps={m.passos} />}
                {m.texto !== "" && <Bubble>{m.texto}</Bubble>}
                {itens.length === 1 && (
                  <Group gap="xs">
                    {sugestoes.map((t) => <Button key={t} variant="subtle" size="sm" onClick={() => perguntar(t)}>{t}</Button>)}
                  </Group>
                )}
              </Message>
            ),
          )}
        </MessageScroller>
        <ChatComposer onSubmit={perguntar} loading={chegando} onStop={parar} onAttach={fn()} />
      </Janela>
    );
  },
};

export const ComErro: Story = {
  name: "Com erro (passo e mensagem)",
  render: () => (
    <Janela>
      <MessageScroller aria-label="Conversa com o assistente" style={{ flex: 1 }}>
        <Message author="Você" time="14:32" side="end">
          <Bubble time="14:32">{pergunta}</Bubble>
        </Message>
        <Message author="Assistente" time="14:32" avatar={assistente}>
          <Trace
            steps={[
              passos[0] as TraceStep,
              passos[1] as TraceStep,
              { title: "Montou a planilha", status: "error", detail: <Anchor component="button" type="button" onClick={fn()}>Tentar de novo</Anchor> },
            ]}
          />
        </Message>
        <Message author="Você" time="14:33" side="end">
          <Bubble time="14:33" error onRetry={fn()}>E em outubro?</Bubble>
        </Message>
      </MessageScroller>
      <ChatComposer onSubmit={fn()} onAttach={fn()} />
    </Janela>
  ),
};

// mensagens seguidas do mesmo autor: o avatar e o cabeçalho só na primeira; muitas, para rolar e ver "Ir para a mensagem mais nova"
export const Agrupadas: Story = {
  name: "Agrupadas, com cabeçalho e rodapé",
  render: () => (
    <Janela>
      <MessageScroller aria-label="Conversa com o assistente" style={{ flex: 1 }}>
        {Array.from({ length: 6 }, (_, i) => (
          <Fragment key={i}>
            <Message author="Você" time={`14:${30 + i}`} side="end" footer={i === 5 ? "Visto" : undefined}>
              <Bubble time={`14:${30 + i}`}>{`Pergunta ${i + 1}: como foi a loja ${["Centro", "Norte", "Shopping"][i % 3] ?? ""}?`}</Bubble>
            </Message>
            <Message author="Assistente" time={`14:${30 + i}`} avatar={assistente} header="Assistente">
              <Bubble>Vendeu 82% da meta.</Bubble>
            </Message>
            <Message author="Assistente" time={`14:${30 + i}`} avatar={assistente} header="Assistente" grouped>
              <Bubble time={`14:${30 + i}`}>Caiu nas duas últimas semanas.</Bubble>
            </Message>
          </Fragment>
        ))}
      </MessageScroller>
    </Janela>
  ),
};

export const Composer: Story = {
  name: "Caixa de perguntar: estados",
  render: () => (
    <Stack style={{ maxWidth: 520 }}>
      <ChatComposer onSubmit={fn()} onAttach={fn()} />
      <ChatComposer onSubmit={fn()} onAttach={fn()} defaultValue="Compare com outubro" attachments={planilha} />
      <ChatComposer onSubmit={fn()} defaultValue="Uma pergunta longa" maxLength={500} withCounter />
      <ChatComposer onSubmit={fn()} defaultValue="Respondendo…" loading onStop={fn()} />
      <ChatComposer onSubmit={fn()} disabled />
    </Stack>
  ),
};
