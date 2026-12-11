import { CountifyProvider } from "@countify-oficial/provider";
import { colors } from "@countify-oficial/tokens";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet, Text, type ViewStyle } from "react-native";
import {
  Alert, Announcement, Avatar, Badge, Button, Card, Divider, EmptyState, Icon, Indicator, Kbd, Notification, Paper, Progress, RingProgress,
  SemiCircleProgress, Skeleton, SkeletonLoader, ThemeIcon,
} from "../src";

const l = colors.light;

describe("Paper, Card e Divider (React Native)", () => {
  it("Paper: o anel vira borda fina; lg ganha sombra", async () => {
    await render(<><Paper testID="a" withBorder /><Paper testID="b" shadow="lg" /></>);
    expect(screen.getByTestId("a")).toHaveStyle({ backgroundColor: l.card, borderRadius: 6, borderWidth: 1, borderColor: l.divider });
    expect(screen.getByTestId("b")).toHaveStyle({ shadowOffset: { width: 0, height: 16 }, elevation: 16 });
  });

  it("Card: recuo 16; a seção primeira encosta em cima e dos lados", async () => {
    await render(<Card testID="c"><Card.Section testID="s"><Text>Foto</Text></Card.Section><Text>Lume</Text></Card>);
    expect(screen.getByTestId("c")).toHaveStyle({ padding: 16, gap: 16, borderWidth: 1 });
    expect(screen.getByTestId("s")).toHaveStyle({ marginHorizontal: -16, marginTop: -16 });
    expect(screen.getByTestId("s")).not.toHaveStyle({ marginBottom: -16 });
  });

  it("Divider com texto", async () => {
    await render(<Divider label="ou" testID="d" />);
    expect(screen.getByText("ou")).toHaveStyle({ color: l.text2, fontSize: 13 });
  });
});

describe("Badge, ThemeIcon, Avatar, Indicator e Kbd (React Native)", () => {
  it("Badge light gray, filled down e dot up", async () => {
    await render(<><Badge testID="a">parcial</Badge><Badge variant="filled" color="down" testID="b">3</Badge><Badge variant="dot" color="up">Online</Badge></>);
    expect(screen.getByTestId("a")).toHaveStyle({ backgroundColor: l.chip, height: 24, borderRadius: 9999 });
    expect(screen.getByText("parcial")).toHaveStyle({ color: l.label, fontSize: 13 });
    expect(screen.getByTestId("b")).toHaveStyle({ backgroundColor: l.down, borderRadius: 9999 });
    expect(screen.getByText("3")).toHaveStyle({ color: l.bg, fontFamily: "Roboto_700Bold" });
    expect(screen.getByText("Online")).toHaveStyle({ color: l.up, fontSize: 15 });
  });

  it("ThemeIcon passa a cor ao ícone", async () => {
    await render(<ThemeIcon testID="t" color="up"><Text testID="x">+</Text></ThemeIcon>);
    expect(screen.getByTestId("t", { includeHiddenElements: true })).toHaveStyle({ width: 40, height: 40, borderRadius: 6, backgroundColor: l.upTint });
  });

  it("Avatar: iniciais com o nome; foto que falha volta às iniciais", async () => {
    await render(<Avatar name="Ana Souza" src="https://x/ana.jpg" />);
    const a = screen.getByLabelText("Ana Souza");
    expect(a).toHaveStyle({ width: 40, borderRadius: 20 });
    const img = a.children[0];
    if (typeof img === "string" || !img) throw new Error("sem imagem");
    await fireEvent(img, "error");
    expect(screen.getByText("AS")).toHaveStyle({ fontFamily: "Roboto_700Bold", fontSize: 15 });
  });

  it("Indicator: contador vermelho no canto", async () => {
    await render(<Indicator label={3}><Icon name="bell" label="Avisos" /></Indicator>);
    // "end" segue a direção do texto (direita em português)
    expect(screen.getByTestId("indicator")).toHaveStyle({ position: "absolute", top: -12, end: -12, backgroundColor: l.down });
  });

  it("Kbd em letra de largura fixa", async () => {
    await render(<Kbd>Ctrl</Kbd>);
    expect(screen.getByText("Ctrl")).toHaveStyle({ fontFamily: "RobotoMono_500Medium", color: l.label });
  });
});

describe("Skeleton, SkeletonLoader e progresso (React Native)", () => {
  it("Skeleton: bloco na cor do chip, de 16, canto 4; visible={false} mostra o conteúdo", async () => {
    await render(<><Skeleton testID="s" animate={false} /><Skeleton visible={false}><Text>1.284</Text></Skeleton></>);
    expect(screen.getByTestId("s", { includeHiddenElements: true })).toHaveStyle({ height: 16, width: "100%", backgroundColor: l.chip, borderRadius: 4 });
    expect(screen.getByText("1.284")).toBeOnTheScreen();
  });

  it("SkeletonLoader: anuncia 'Carregando' ocupado; stat tem os blocos do mockup", async () => {
    const { container } = await render(<SkeletonLoader variant="stat" testID="sl" animate={false} />);
    expect(screen.getByLabelText("Carregando")).toBeBusy();
    const estilo = (n: { props: { style?: unknown } }) => StyleSheet.flatten(n.props.style as ViewStyle | undefined) ?? {};
    const blocos = container.queryAll((n) => typeof n.type === "string" && estilo(n).backgroundColor === l.chip);
    expect(blocos.map((b) => [estilo(b).width, estilo(b).height])).toEqual([[96, 16], [140, 32], [112, 16]]);
  });

  it("SkeletonLoader: table tem o cabeçalho mais baixo e uma linha por count; form, rótulo e caixa de 40", async () => {
    const estilo = (n: { props: { style?: unknown } }) => StyleSheet.flatten(n.props.style as ViewStyle | undefined) ?? {};
    const blocosDe = (c: { queryAll: (f: (n: { type: unknown; props: { style?: unknown } }) => boolean) => { props: { style?: unknown } }[] }) =>
      c.queryAll((n) => typeof n.type === "string" && estilo(n).backgroundColor === l.chip);
    const tabela = await render(<SkeletonLoader variant="table" count={2} columns={3} animate={false} />);
    const t = blocosDe(tabela.container);
    expect(t).toHaveLength(9);
    expect(t.slice(0, 3).map((b) => estilo(b).height)).toEqual([12, 12, 12]);
    await tabela.unmount();
    const ficha = await render(<SkeletonLoader variant="form" count={2} animate={false} />);
    expect(blocosDe(ficha.container).map((b) => estilo(b).height)).toEqual([12, 40, 12, 40]);
  });

  it("delay: SkeletonLoader espera 1 s com opacidade 0 (guarda o lugar, segue ocupado); Skeleton e Loader com delay também", async () => {
    jest.useFakeTimers();
    await render(<><SkeletonLoader testID="sl" animate={false} /><Skeleton testID="s" delay={500} animate={false} /><SkeletonLoader testID="na-hora" delay={0} /></>);
    const opacidade = (id: string) => (StyleSheet.flatten(screen.getByTestId(id, { includeHiddenElements: true }).props.style as ViewStyle) as ViewStyle | undefined)?.opacity;
    expect(screen.getByTestId("sl")).toBeBusy();
    expect(opacidade("sl")).toBe(0);
    expect(opacidade("s")).toBe(0);
    expect(opacidade("na-hora")).toBeUndefined();
    await act(() => jest.advanceTimersByTime(1000));
    expect(opacidade("sl")).toBeUndefined();
    expect(opacidade("s")).toBeUndefined();
    jest.useRealTimers();
  });

  it("Progress: papel progressbar com valor limitado e meta", async () => {
    await render(<Progress value={130} marker={80} accessibilityLabel="Meta do mês" />);
    const p = screen.getByRole("progressbar", { name: "Meta do mês" });
    expect(p.props).toMatchObject({ accessibilityValue: { min: 0, max: 100, now: 100 } });
  });

  it("RingProgress e SemiCircleProgress no tamanho padrão (120 e 200)", async () => {
    await render(<><RingProgress testID="r" sections={[{ value: 40, color: "accent" }]} label={<Text>40%</Text>} /><SemiCircleProgress value={50} accessibilityLabel="Conversão" /></>);
    expect(screen.getByTestId("r")).toHaveStyle({ width: 120, height: 120 });
    expect(screen.getByText("40%")).toBeOnTheScreen();
    expect(screen.getByRole("progressbar", { name: "Conversão" })).toHaveStyle({ width: 200, height: 120 });
  });
});

describe("Alert, Notification e EmptyState (React Native)", () => {
  it("Alert de erro é alert; fechar chama onClose", async () => {
    const aoFechar = jest.fn();
    await render(<Alert testID="a" color="down" title="Não foi possível carregar" withCloseButton onClose={aoFechar}>Tente de novo.</Alert>);
    // o papel fica no contêiner sem agrupar (accessible) para o botão de fechar continuar alcançável
    expect(screen.getByTestId("a").props).toMatchObject({ accessibilityRole: "alert", accessibilityLiveRegion: "assertive" });
    expect(screen.getByText("Não foi possível carregar")).toHaveStyle({ fontFamily: "Roboto_500Medium", color: l.text });
    await fireEvent.press(screen.getByRole("button", { name: "Fechar" }));
    expect(aoFechar).toHaveBeenCalled();
  });

  it("Notification: cores invertidas e sombra", async () => {
    await render(<CountifyProvider defaultColorScheme="dark"><Notification testID="n" title="Análise salva" /></CountifyProvider>);
    expect(screen.getByTestId("n")).toHaveStyle({ backgroundColor: colors.dark.text, minHeight: 40 });
    expect(screen.getByText("Análise salva")).toHaveStyle({ color: colors.dark.bg });
  });

  it("Notification: a ação usa as cores do outro modo; no vermelho, o texto do outro modo", async () => {
    const aviso = (color?: "down") => <Notification color={color} title="Análise salva" action={<Button variant="subtle" size="sm">Desfazer</Button>} withCloseButton />;
    await render(<CountifyProvider defaultColorScheme="dark">{aviso()}</CountifyProvider>);
    expect(screen.getByText("Desfazer")).toHaveStyle({ color: colors.light.accent });
    await render(<CountifyProvider defaultColorScheme="light">{aviso("down")}</CountifyProvider>);
    expect(screen.getByText("Desfazer")).toHaveStyle({ color: colors.dark.text });
  });

  it("EmptyState centralizado", async () => {
    await render(<EmptyState title="Nenhuma análise salva" description="Salve uma análise." />);
    expect(screen.getByText("Nenhuma análise salva")).toHaveStyle({ textAlign: "center", fontSize: 17 });
  });

  it("EmptyState variant=error: alert, título padrão e Tentar de novo", async () => {
    const tentar = jest.fn();
    await render(<EmptyState testID="e" variant="error" onRetry={tentar} />);
    expect(screen.getByTestId("e").props).toMatchObject({ accessibilityRole: "alert" });
    expect(screen.getByText("Esta parte não carregou")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(tentar).toHaveBeenCalled();
  });
});

describe("Announcement (React Native)", () => {
  it("cartão com anel, quadrado do tom, título, texto e ação; o × Dispensar esconde e chama onDismiss", async () => {
    const aoDispensar = jest.fn();
    await render(
      <Announcement testID="a" title="Nova versão do agente" action={<Button size="sm" variant="subtle">Ver o que mudou</Button>} onDismiss={aoDispensar}>
        A 1.2.0 conta pessoas em duas portas.
      </Announcement>,
    );
    expect(screen.getByTestId("a")).toHaveStyle({ backgroundColor: l.card, borderRadius: 6, padding: 16, borderWidth: 1, borderColor: l.divider });
    expect(screen.getByText("Nova versão do agente")).toHaveStyle({ fontFamily: "Roboto_500Medium", color: l.text, fontSize: 17 });
    expect(screen.getByText("A 1.2.0 conta pessoas em duas portas.")).toHaveStyle({ color: l.text2, fontSize: 15 });
    expect(screen.getByRole("button", { name: "Ver o que mudou" })).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Dispensar" }));
    expect(aoDispensar).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("a")).toBeNull();
  });

  it("controlado: o app decide; defaultOpened={false} começa fechado; nome do × pelo provider", async () => {
    await render(
      <CountifyProvider messages={{ dismiss: "Dismiss" }}>
        <Announcement testID="c" title="Fica" opened onDismiss={() => undefined} />
        <Announcement testID="f" title="Fechado" defaultOpened={false} />
      </CountifyProvider>,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.getByTestId("c")).toBeTruthy();
    expect(screen.queryByTestId("f")).toBeNull();
  });
});
