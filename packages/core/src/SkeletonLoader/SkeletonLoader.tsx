import { useDelay } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import { skeletonStat, type Responsive } from "@countify-oficial/tokens";
import type { ComponentPropsWithRef } from "react";
import { Card } from "../Card/Card";
import { Paper } from "../Paper/Paper";
import { SimpleGrid } from "../SimpleGrid/SimpleGrid";
import { Skeleton } from "../Skeleton/Skeleton";
import { ANUNCIO } from "../anuncio";
import { useStyles, type StylesApiProps } from "../styles";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import classes from "./SkeletonLoader.module.css";

/** text: linhas de texto; stat: cartões de número; list: linhas de lista com avatar; card: cartão com título e texto;
 * form: campos de ficha (rótulo e caixa); table: tabela com cabeçalho e linhas. */
export type SkeletonLoaderVariant = "text" | "stat" | "list" | "card" | "form" | "table";

export interface SkeletonLoaderProps
  extends StylesApiProps<"root" | "row" | "lines" | "field">, Omit<ComponentPropsWithRef<"div">, "className" | "style" | "children"> {
  /** A forma do conteúdo que vai chegar. Padrão: text. */
  variant?: SkeletonLoaderVariant | undefined;
  /** Quantas linhas (text, list, table), cartões (stat, card) ou campos (form). Padrão: 3 em text e list, 5 em table, 4 em form, 1 em stat e card. */
  count?: number | undefined;
  /** Colunas dos cartões (stat, card) ou dos campos (form), por ponto de quebra. Padrão: 1. */
  cols?: Responsive<number> | undefined;
  /** Colunas da tabela (table). Padrão: 4. */
  columns?: number | undefined;
  /** Pulsa. Padrão: true (para com "reduzir movimento"). */
  animate?: boolean | undefined;
  /** O que o leitor de tela anuncia. Padrão: "Carregando" do provider. */
  label?: string | undefined;
  /**
   * Espera (ms) antes de mostrar os blocos: o que chega em menos de 1 s não pisca um carregando. Enquanto espera, a área
   * fica do tamanho dos blocos (a tela não pula), invisível e calada. 0 mostra na hora. Padrão: 1000.
   */
  delay?: number | undefined;
}

// larguras das células da tabela, por coluna: variam para não parecer uma grade de tijolos
const CELULAS = ["70%", "90%", "50%", "60%", "80%"];
const PADRAO = { text: 3, list: 3, table: 5, form: 4, stat: 1, card: 1 } as const;

const linhas = (n: number, animate: boolean) =>
  Array.from({ length: n }, (_, i) => <Skeleton key={i} animate={animate} width={i === n - 1 && n > 1 ? "60%" : "100%"} />);

/**
 * O "Carregando" da Countify pronto: blocos cinza no formato do conteúdo (linhas, cartões de número, lista ou
 * cartão), sem girador. Ocupa o lugar do conteúdo; o layout não pula quando ele chega.
 */
export function SkeletonLoader(props: SkeletonLoaderProps) {
  const messages = useMessages();
  const { variant = "text", count, cols = 1, columns = 4, animate = true, label = messages.loading, delay = 1000, className, style, classNames, styles, ...rest } =
    useComponentProps("SkeletonLoader", {}, props);
  const getStyles = useStyles("SkeletonLoader", classes, { className, style, classNames, styles });
  const n = count ?? PADRAO[variant];
  const vezes = Array.from({ length: n }, (_, i) => i);
  const pronto = useDelay(delay);
  // o texto entra com os blocos: o leitor de tela anuncia o que muda dentro da região (aria-busy nela calaria o aviso)
  const anuncia = useDelay(Math.max(delay, ANUNCIO));
  const status = { role: "status", "aria-label": label, ...rest, "data-variant": variant, "data-waiting": !pronto || undefined } as const;
  const aviso = <VisuallyHidden>{anuncia && label}</VisuallyHidden>;

  if (variant === "text") return <div {...status} {...getStyles("root")}>{linhas(n, animate)}{aviso}</div>;

  if (variant === "list") {
    return (
      <Paper {...status} withBorder {...getStyles("root")}>
        {vezes.map((i) => (
          <div key={i} {...getStyles("row")}>
            <Skeleton circle height={40} animate={animate} />
            <div {...getStyles("lines")}>
              <Skeleton width="60%" animate={animate} />
              <Skeleton width="40%" animate={animate} />
            </div>
          </div>
        ))}
        {aviso}
      </Paper>
    );
  }

  if (variant === "table") {
    const colunas = Array.from({ length: columns }, (_, j) => j);
    return (
      <Paper {...status} withBorder {...getStyles("root", { "--sl-columns": columns })}>
        {[-1, ...vezes].map((i) => (
          <div key={i} data-head={i < 0 || undefined} {...getStyles("row")}>
            {colunas.map((j) => (
              <Skeleton key={j} animate={animate} height={i < 0 ? "var(--cf-space-3)" : undefined} width={i < 0 ? "50%" : CELULAS[(i + j) % CELULAS.length]} />
            ))}
          </div>
        ))}
        {aviso}
      </Paper>
    );
  }

  if (variant === "form") {
    return (
      <SimpleGrid {...status} cols={cols} spacing={4} {...getStyles("root")}>
        {vezes.map((i) => (
          <div key={i} {...getStyles("field")}>
            <Skeleton width={i % 2 ? "45%" : "30%"} height="var(--cf-space-3)" animate={animate} />
            <Skeleton height="var(--cf-input-height-md)" radius="sm" animate={animate} />
          </div>
        ))}
        {aviso}
      </SimpleGrid>
    );
  }

  return (
    <SimpleGrid {...status} cols={cols} spacing={3} {...getStyles("root")}>
      {vezes.map((i) =>
        variant === "stat" ? (
          <Card key={i} gap={3}>
            {(["label", "value", "detail"] as const).map((parte) => (
              <Skeleton key={parte} width={skeletonStat[parte].width} height={skeletonStat[parte].height} animate={animate} />
            ))}
          </Card>
        ) : (
          <Card key={i} gap={3}>
            <Skeleton width="50%" height={skeletonStat.value.height} animate={animate} />
            {linhas(3, animate)}
          </Card>
        ),
      )}
      {aviso}
    </SimpleGrid>
  );
}
