import { useDelay } from "@countify-oficial/hooks";
import { useComponentProps, useCountifyTheme, useMessages } from "@countify-oficial/provider";
import { borderWidth, controlHeight, listRowHeight, skeletonStat, space, type Responsive } from "@countify-oficial/tokens";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { Card } from "../Card/Card";
import { Paper } from "../Paper/Paper";
import { SimpleGrid } from "../SimpleGrid/SimpleGrid";
import { Skeleton } from "../Skeleton/Skeleton";

/** text: linhas de texto; stat: cartões de número; list: linhas de lista com avatar; card: cartão com título e texto;
 * form: campos de ficha (rótulo e caixa); table: tabela com cabeçalho e linhas. */
export type SkeletonLoaderVariant = "text" | "stat" | "list" | "card" | "form" | "table";

export interface SkeletonLoaderProps {
  /** A forma do conteúdo que vai chegar. Padrão: text. */
  variant?: SkeletonLoaderVariant | undefined;
  /** Quantas linhas (text, list, table), cartões (stat, card) ou campos (form). Padrão: 3 em text e list, 5 em table, 4 em form, 1 em stat e card. */
  count?: number | undefined;
  /** Colunas dos cartões (stat, card) ou dos campos (form), pela largura da tela. Padrão: 1. */
  cols?: Responsive<number> | undefined;
  /** Colunas da tabela (table). Padrão: 4. */
  columns?: number | undefined;
  /** Pulsa. Padrão: true (para com "reduzir movimento"). */
  animate?: boolean | undefined;
  /** O que o leitor de tela anuncia. Padrão: "Carregando" do provider. */
  label?: string | undefined;
  /**
   * Espera (ms) antes de mostrar os blocos: o que chega em menos de 1 s não pisca um carregando. Enquanto espera, a área
   * fica do tamanho dos blocos (a tela não pula), invisível, com busy. 0 mostra na hora. Padrão: 1000.
   */
  delay?: number | undefined;
  style?: StyleProp<ViewStyle>;
  testID?: string | undefined;
}

// larguras das células da tabela, por coluna: variam para não parecer uma grade de tijolos
const CELULAS = ["70%", "90%", "50%", "60%", "80%"] as const;
const PADRAO = { text: 3, list: 3, table: 5, form: 4, stat: 1, card: 1 } as const;

const linhas = (n: number, animate: boolean) =>
  Array.from({ length: n }, (_, i) => <Skeleton key={i} animate={animate} width={i === n - 1 && n > 1 ? "60%" : "100%"} />);

/** O "Carregando" da Countify pronto: blocos cinza no formato do conteúdo, sem girador. */
export function SkeletonLoader(props: SkeletonLoaderProps) {
  const messages = useMessages();
  const { variant = "text", count, cols = 1, columns = 4, animate = true, label = messages.loading, delay = 1000, style: estilo, testID } = useComponentProps("SkeletonLoader", {}, props);
  const { colors: c } = useCountifyTheme();
  const n = count ?? PADRAO[variant];
  const vezes = Array.from({ length: n }, (_, i) => i);
  const pronto = useDelay(delay);
  // o delay: opacidade 0, e não sumir, para guardar o lugar e o leitor de tela continuar achando o busy
  const style = [estilo, !pronto && { opacity: 0 }];
  const status = { accessible: true, accessibilityLabel: label, accessibilityState: { busy: true }, testID } as const;

  if (variant === "text") return <View {...status} style={[{ gap: space[2] }, style]}>{linhas(n, animate)}</View>;

  if (variant === "list") {
    return (
      <Paper {...status} withBorder style={style}>
        {vezes.map((i) => (
          <View
            key={i}
            style={[
              { flexDirection: "row", alignItems: "center", gap: space[3], minHeight: listRowHeight, paddingVertical: space[3], paddingHorizontal: space[4] },
              i > 0 && { marginLeft: space[4], paddingLeft: 0, borderTopWidth: borderWidth.thin, borderColor: c.divider },
            ]}
          >
            <Skeleton circle height={40} animate={animate} />
            <View style={{ flex: 1, gap: space[2] }}>
              <Skeleton width="60%" animate={animate} />
              <Skeleton width="40%" animate={animate} />
            </View>
          </View>
        ))}
      </Paper>
    );
  }

  if (variant === "table") {
    const colunas = Array.from({ length: columns }, (_, j) => j);
    return (
      <Paper {...status} withBorder style={style}>
        {[-1, ...vezes].map((i) => (
          <View
            key={i}
            style={[{ flexDirection: "row", gap: space[4], paddingVertical: space[3], paddingHorizontal: space[4] }, i >= 0 && { borderTopWidth: borderWidth.thin, borderColor: c.divider }]}
          >
            {colunas.map((j) => (
              <View key={j} style={{ flex: 1 }}>
                <Skeleton animate={animate} height={i < 0 ? space[3] : space[4]} width={i < 0 ? "50%" : CELULAS[(i + j) % CELULAS.length]} />
              </View>
            ))}
          </View>
        ))}
      </Paper>
    );
  }

  if (variant === "form") {
    return (
      <SimpleGrid {...status} cols={cols} spacing={4} style={style}>
        {vezes.map((i) => (
          <View key={i} style={{ gap: space[2] }}>
            <Skeleton width={i % 2 ? "45%" : "30%"} height={space[3]} animate={animate} />
            <Skeleton height={controlHeight.input.md} radius="sm" animate={animate} />
          </View>
        ))}
      </SimpleGrid>
    );
  }

  return (
    <SimpleGrid {...status} cols={cols} spacing={3} style={style}>
      {vezes.map((i) => (
        <Card key={i} gap={3}>
          {variant === "stat"
            ? (["label", "value", "detail"] as const).map((parte) => (
                <Skeleton key={parte} width={skeletonStat[parte].width} height={skeletonStat[parte].height} animate={animate} />
              ))
            : [<Skeleton key="t" width="50%" height={skeletonStat.value.height} animate={animate} />, ...linhas(3, animate)]}
        </Card>
      ))}
    </SimpleGrid>
  );
}
