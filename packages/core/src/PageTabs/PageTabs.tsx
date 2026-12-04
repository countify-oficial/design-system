import { useComponentProps, useMessages } from "@countify-oficial/provider";
import type { IconName } from "@countify-oficial/tokens";
import { Children, createContext, useContext, useEffect, useEffectEvent, useRef, useState, type ComponentPropsWithRef, type DragEvent, type ElementType, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { Icon } from "../Icon/Icon";
import { keepInView } from "../keepInView";
import type { PolymorphicProps } from "../polymorphic";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./PageTabs.module.css";

export interface PageTabsProps extends StylesApiProps<"root" | "list">, Omit<ComponentPropsWithRef<"nav">, "className" | "style"> {
  /** Nome da navegação. Padrão: "Telas abertas" do provider. */
  "aria-label"?: string | undefined;
  /** Com ela, a pessoa reordena as abas: arrastando, ou com Alt + seta para o lado na aba. Recebe as posições de antes e depois. */
  onReorder?: ((from: number, to: number) => void) | undefined;
  /**
   * Com ela, a aba solta no meio de outra une as duas (duas telas lado a lado); nas pontas, continua reordenando.
   * Não vale para as abas com `paired`. Recebe a arrastada e a de baixo.
   */
  onJoin?: ((from: number, to: number) => void) | undefined;
  /** Enquanto a aba está parada no meio de outra (para mostrar como ficaria); null quando sai. */
  onJoinPreview?: ((join: { from: number; to: number } | null) => void) | undefined;
}

/** O tipo do que se arrasta de uma aba com `value`: a SplitView aceita com `dropType={PAGE_TAB_DRAG_TYPE}`. */
export const PAGE_TAB_DRAG_TYPE = "application/x-countify-page-tab";

type Alvo = { indice: number; onde: "before" | "after" | "join" };
interface Reordem {
  mover: (de: number, para: number) => void;
  arrastado: number | null;
  setArrastado: (i: number | null) => void;
  alvo: Alvo | null;
  setAlvo: (a: Alvo | null) => void;
  total: number;
  unir: ((de: number, para: number) => void) | undefined;
  /** A arrastada tem `paired`: não se une. */
  pareada: boolean;
  setPareada: (p: boolean) => void;
}
const ReordemContext = createContext<Reordem | null>(null);
const IndiceContext = createContext(0);

/** As telas abertas do programa, uma aba por endereço, que a pessoa fecha. Para trocar painéis na mesma tela, use Tabs. */
function PageTabsRoot(props: PageTabsProps) {
  const messages = useMessages();
  const { children, onReorder, onJoin, onJoinPreview, className, style, classNames, styles, ...rest } = useComponentProps("PageTabs", {}, props);
  const getStyles = useStyles("PageTabs", classes, { className, style, classNames, styles });
  const [arrastado, setArrastado] = useState<number | null>(null);
  const [alvo, setAlvo] = useState<Alvo | null>(null);
  const [pareada, setPareada] = useState(false);
  const unindo = arrastado !== null && alvo?.onde === "join" ? alvo.indice : null;
  const previa = useEffectEvent((j: { from: number; to: number } | null) => onJoinPreview?.(j));
  useEffect(() => {
    if (arrastado === null || unindo === null) return;
    previa({ from: arrastado, to: unindo });
    return () => previa(null);
  }, [arrastado, unindo]);
  const mover = (de: number, para: number) => {
    if (onReorder && de !== para) onReorder(de, para);
  };
  const abas = Children.toArray(children);
  return (
    <nav
      aria-label={messages.openPages}
      {...rest}
      {...getStyles("root")}
    >
      <ul {...getStyles("list")}>
        <ReordemContext value={onReorder ? { mover, arrastado, setArrastado, alvo, setAlvo, total: abas.length, unir: onJoin, pareada, setPareada } : null}>
          {abas.map((aba, i) => (
            // a chave já vem do toArray
            <IndiceContext key={(aba as { key?: string }).key ?? i} value={i}>
              {aba}
            </IndiceContext>
          ))}
        </ReordemContext>
      </ul>
    </nav>
  );
}

export interface PageTabOwnProps extends StylesApiProps<"tab" | "link" | "close"> {
  label: string;
  icon?: IconName | undefined;
  /** A tela que está na frente. */
  active?: boolean | undefined;
  /** Com ela, a aba ganha o X. */
  onClose?: (() => void) | undefined;
  /** Quem é a aba no arrasto (PAGE_TAB_DRAG_TYPE): com ele, a aba arrasta até a SplitView. */
  value?: string | undefined;
  /** A aba está à vista ao lado da ativa (SplitView): ganha o traço mais claro. */
  paired?: boolean | undefined;
}

export type PageTabProps<C extends ElementType = "a"> = PolymorphicProps<C, PageTabOwnProps>;

/** Uma tela aberta: o link (component={Link} do roteador) e o X. */
export function PageTab<C extends ElementType = "a">(props: PageTabProps<C>) {
  const messages = useMessages();
  const { component, label, icon, active, onClose, value, paired, className, style, classNames, styles, ...rest } = useComponentProps("PageTab", {}, props);
  const getStyles = useStyles("PageTab", classes, { className, style, classNames, styles }, "tab");
  const Componente: ElementType = component ?? "a";
  const aba = useRef<HTMLLIElement>(null);
  const fechar = useRef<HTMLButtonElement>(null);
  // O fundo do X sob o mouse vem do movimento de verdade, não do :hover: depois de um arrasto o navegador marca o que
  // ficou sob o cursor sem o mouse ter se mexido, e o Safari deixa essa marca presa mesmo com o mouse longe.
  const [sobOX, setSobOX] = useState(false);
  useEffect(() => {
    if (!sobOX) return;
    const mexeu = (e: PointerEvent) => {
      if (!fechar.current?.contains(e.target as Node)) setSobOX(false);
    };
    // saiu da janela
    const saiu = (e: PointerEvent) => {
      if (e.relatedTarget === null) setSobOX(false);
    };
    document.addEventListener("pointermove", mexeu);
    document.addEventListener("pointerout", saiu);
    return () => {
      document.removeEventListener("pointermove", mexeu);
      document.removeEventListener("pointerout", saiu);
    };
  }, [sobOX]);
  const reordem = useContext(ReordemContext);
  const indice = useContext(IndiceContext);
  // a aba da frente fica à vista quando não cabem todas
  useEffect(() => {
    const faixa = aba.current?.closest("nav");
    if (active && aba.current && faixa) keepInView(faixa, aba.current);
  }, [active]);
  return (
    <li
      ref={aba}
      data-active={active || undefined}
      data-paired={paired || undefined}
      data-dragging={reordem?.arrastado === indice || undefined}
      data-drop={reordem?.alvo?.indice === indice ? reordem.alvo.onde : undefined}
      {...(reordem || value !== undefined
        ? {
            draggable: true,
            onDragStart: (e: DragEvent<HTMLLIElement>) => {
              e.dataTransfer.effectAllowed = "move";
              // o que segue o cursor é a própria aba, não a etiqueta do link do navegador (nome e endereço)
              const caixa = e.currentTarget.getBoundingClientRect();
              // (o "in": o arrasto simulado dos testes não tem setDragImage)
              if ("setDragImage" in e.dataTransfer) e.dataTransfer.setDragImage(e.currentTarget, e.clientX - caixa.left, e.clientY - caixa.top);
              e.dataTransfer.setData("text/plain", label);
              if (value !== undefined) e.dataTransfer.setData(PAGE_TAB_DRAG_TYPE, value);
              reordem?.setArrastado(indice);
              reordem?.setPareada(!!paired);
            },
            onDragEnd: () => {
              reordem?.setArrastado(null);
              reordem?.setAlvo(null);
            },
          }
        : {})}
      {...(reordem
        ? {
            onDragOver: (e: DragEvent<HTMLLIElement>) => {
              if (reordem.arrastado === null) return;
              e.preventDefault();
              const caixa = e.currentTarget.getBoundingClientRect();
              const x = (e.clientX - caixa.left) / (caixa.width || 1);
              // com onJoin, o meio une; as pontas (um quarto de cada lado) reordenam
              const une = !!reordem.unir && reordem.arrastado !== indice && !reordem.pareada && !paired;
              const onde = une && x >= 0.25 && x <= 0.75 ? "join" : x < 0.5 ? "before" : "after";
              if (reordem.alvo?.indice !== indice || reordem.alvo.onde !== onde) reordem.setAlvo({ indice, onde });
            },
            onDragLeave: (e: DragEvent<HTMLLIElement>) => {
              // saiu da aba (para a tela, para fora): a prévia de unir some
              if (reordem.alvo?.indice === indice && !e.currentTarget.contains(e.relatedTarget as Node | null)) reordem.setAlvo(null);
            },
            onDrop: (e: DragEvent<HTMLLIElement>) => {
              e.preventDefault();
              const { arrastado, alvo } = reordem;
              reordem.setArrastado(null);
              reordem.setAlvo(null);
              if (arrastado === null || !alvo) return;
              if (alvo.onde === "join") return reordem.unir?.(arrastado, alvo.indice);
              // a posição final conta a aba que saiu da frente
              const para = alvo.indice + (alvo.onde === "after" ? 1 : 0);
              reordem.mover(arrastado, para > arrastado ? para - 1 : para);
            },
          }
        : {})}
      {...getStyles("tab")}
    >
      <Componente
        aria-current={active ? "page" : undefined}
        aria-keyshortcuts={reordem ? "Alt+ArrowLeft Alt+ArrowRight" : undefined}
        // quem arrasta é a aba inteira (o <li>), não o link
        draggable={reordem || value !== undefined ? false : undefined}
        {...rest}
        onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
          (rest as { onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void }).onKeyDown?.(e);
          if (!reordem || !e.altKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
          e.preventDefault();
          const para = indice + (e.key === "ArrowLeft" ? -1 : 1);
          if (para < 0 || para >= reordem.total) return;
          const link = e.currentTarget;
          reordem.mover(indice, para);
          // ao mudar de lugar, a aba sai e volta na lista, e o navegador tira o foco dela
          requestAnimationFrame(() => link.focus());
        }}
        {...getStyles("link")}
      >
        {icon && <Icon name={icon} size="xs" />}
        {label}
      </Componente>
      {onClose && (
        <ActionIcon
          ref={fechar}
          aria-label={`${messages.close} ${label}`}
          color="text2"
          data-hover={sobOX || undefined}
          onPointerMove={(e: ReactPointerEvent<HTMLButtonElement>) => e.pointerType !== "touch" && !sobOX && setSobOX(true)}
          onPointerLeave={() => setSobOX(false)}
          onClick={onClose}
          {...getStyles("close")}
        >
          <Icon name="close" size="xs" />
        </ActionIcon>
      )}
    </li>
  );
}

/** PageTabs com PageTabs.Tab. */
export const PageTabs = Object.assign(PageTabsRoot, { Tab: PageTab });
