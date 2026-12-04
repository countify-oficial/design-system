import { useControllableState } from "@countify-oficial/hooks";
import { findTreeNode, hasContent, treeCheckState, treeLeaves, useComponentProps, type TreeNode } from "@countify-oficial/provider";
import { useEffect, useState, type ComponentPropsWithRef, type DragEvent, type KeyboardEvent } from "react";
import { Icon } from "../Icon/Icon";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./Tree.module.css";

export interface TreeProps extends StylesApiProps<"root" | "group" | "node" | "chevron" | "check" | "label" | "rightSection">, Omit<ComponentPropsWithRef<"ul">, "className" | "style" | "onSelect" | "defaultChecked"> {
  data: TreeNode[];
  /** Nós abertos (controlado). */
  expanded?: string[] | undefined;
  defaultExpanded?: string[] | undefined;
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
  /** O nó escolhido (sem caixas). */
  selected?: string | null | undefined;
  defaultSelected?: string | null | undefined;
  onSelect?: ((value: string, node: TreeNode) => void) | undefined;
  /** Caixas de marcar: marcar um pai marca as folhas de baixo; o pai fica meio marcado com só algumas. */
  withCheckboxes?: boolean | undefined;
  /** As folhas marcadas (com caixas). */
  checked?: string[] | undefined;
  defaultChecked?: string[] | undefined;
  onCheckedChange?: ((checked: string[]) => void) | undefined;
  /** Só folhas podem ser escolhidas (sem caixas). */
  leavesOnly?: boolean | undefined;
  /**
   * Deixa reordenar: arrastando, ou Alt + setas para cima e para baixo (no fim da lista, passa para o pai vizinho). O nó
   * fica no mesmo nível; `index` é a posição na lista de filhos de `parent` já sem ele. A árvore não muda sozinha: aplique
   * com `moveTreeNode` (ou recuse) e devolva em `data`.
   */
  onMove?: ((value: string, parent: string | null, index: number) => void) | undefined;
  /** Se o nó pode ir para dentro de `parent` (null: a raiz). Padrão: pode. */
  canDrop?: ((value: string, parent: string | null) => boolean) | undefined;
}

interface Linha {
  no: TreeNode;
  nivel: number;
  pai: string | null;
}

/** Os nós visíveis, na ordem (para as setas). */
function visiveis(dados: TreeNode[], abertos: string[], nivel = 0, pai: string | null = null, tudo = false): Linha[] {
  return dados.flatMap((no) => [
    { no, nivel, pai },
    ...(no.children?.length && (tudo || abertos.includes(no.value)) ? visiveis(no.children, abertos, nivel + 1, no.value, tudo) : []),
  ]);
}

/** Todos os nós, abertos ou não, com nível e pai. */
const todas = (dados: TreeNode[]) => visiveis(dados, [], 0, null, true);

/**
 * Árvore (role tree): setas sobem e descem; direita abre ou entra; esquerda fecha ou volta ao pai; Home e End; Enter
 * ou espaço escolhe (ou marca, com caixas).
 */
export function Tree(props: TreeProps) {
  const {
    data, expanded, defaultExpanded, onExpandedChange, selected, defaultSelected, onSelect, withCheckboxes, checked, defaultChecked, onCheckedChange, leavesOnly,
    onMove, canDrop = () => true, className, style, classNames, styles, ...rest
  } = useComponentProps("Tree", {}, props);
  const getStyles = useStyles("Tree", classes, { className, style, classNames, styles });
  const [abertos, setAbertos] = useControllableState<string[]>({ value: expanded, defaultValue: defaultExpanded ?? [], onChange: onExpandedChange });
  const [escolhido, setEscolhido] = useControllableState<string | null>({ value: selected, defaultValue: defaultSelected ?? null });
  const [marcados, setMarcados] = useControllableState<string[]>({ value: checked, defaultValue: defaultChecked ?? [], onChange: onCheckedChange });
  const linhas = visiveis(data, abertos);
  const [foco, setFoco] = useState<string | null>(null);
  const [raiz, setRaiz] = useState<HTMLUListElement | null>(null);
  const [arrastado, setArrastado] = useState<string | null>(null);
  const [alvo, setAlvo] = useState<{ value: string; onde: "before" | "after" | "inside" } | null>(null);
  const atual = foco ?? escolhido ?? linhas[0]?.no.value ?? null;
  // o foco do teclado segue o nó atual (também quando ele muda de lugar e é desenhado de novo)
  useEffect(() => {
    if (foco) raiz?.querySelector<HTMLElement>(`[data-value="${CSS.escape(foco)}"]`)?.focus();
  }, [foco, raiz, data]);
  const alternar = (v: string) => setAbertos(abertos.includes(v) ? abertos.filter((x) => x !== v) : [...abertos, v]);
  const filhosDe = (pai: string | null) => (pai === null ? data : (findTreeNode(data, pai)?.children ?? []));
  const paiDe = (v: string) => todas(data).find((l) => l.no.value === v)?.pai ?? null;
  const mover = (v: string, pai: string | null, indice: number) => {
    if (!onMove || !canDrop(v, pai)) return false;
    if (pai !== null && !abertos.includes(pai)) setAbertos([...abertos, pai]);
    setFoco(v);
    onMove(v, pai, indice);
    return true;
  };
  // Alt + seta: troca com o irmão; no fim da lista, vai para o fim (ou o começo) do pai vizinho que aceita
  const moverComTeclado = (v: string, passo: -1 | 1) => {
    const pai = paiDe(v);
    const irmaos = filhosDe(pai);
    const i = irmaos.findIndex((n) => n.value === v);
    if (i + passo >= 0 && i + passo < irmaos.length) return mover(v, pai, i + passo);
    if (pai === null) return false;
    const tios = filhosDe(paiDe(pai));
    for (let k = tios.findIndex((n) => n.value === pai) + passo; k >= 0 && k < tios.length; k += passo) {
      const tio = tios[k];
      if (tio && canDrop(v, tio.value)) return mover(v, tio.value, passo === 1 ? 0 : (tio.children ?? []).filter((n) => n.value !== v).length);
    }
    return false;
  };
  const nivelDe = (v: string) => todas(data).find((l) => l.no.value === v)?.nivel ?? -1;
  const soltar = () => {
    if (arrastado && alvo) {
      if (alvo.onde === "inside") mover(arrastado, alvo.value, filhosDe(alvo.value).filter((n) => n.value !== arrastado).length);
      else {
        const pai = paiDe(alvo.value);
        const i = filhosDe(pai).filter((n) => n.value !== arrastado).findIndex((n) => n.value === alvo.value);
        mover(arrastado, pai, i + (alvo.onde === "after" ? 1 : 0));
      }
    }
    setArrastado(null);
    setAlvo(null);
  };
  const acionar = (no: TreeNode) => {
    if (no.disabled) return;
    if (withCheckboxes) {
      const folhas = treeLeaves(no);
      const tudo = treeCheckState(no, marcados) === "all";
      setMarcados(tudo ? marcados.filter((m) => !folhas.includes(m)) : [...new Set([...marcados, ...folhas])]);
      return;
    }
    if (leavesOnly && no.children?.length) {
      alternar(no.value);
      return;
    }
    setEscolhido(no.value);
    onSelect?.(no.value, no);
  };
  const aoTeclar = (e: KeyboardEvent<HTMLElement>, i: number) => {
    const linha = linhas[i];
    if (!linha) return;
    const temFilhos = !!linha.no.children?.length;
    const aberto = abertos.includes(linha.no.value);
    const ir = (k: number) => {
      const destino = linhas[Math.max(0, Math.min(linhas.length - 1, k))];
      if (destino) setFoco(destino.no.value);
    };
    if (onMove && e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      moverComTeclado(linha.no.value, e.key === "ArrowUp" ? -1 : 1);
      return;
    }
    const acoes: Record<string, () => void> = {
      ArrowDown: () => ir(i + 1),
      ArrowUp: () => ir(i - 1),
      Home: () => ir(0),
      End: () => ir(linhas.length - 1),
      ArrowRight: () => (temFilhos ? (aberto ? ir(i + 1) : alternar(linha.no.value)) : undefined),
      ArrowLeft: () => (temFilhos && aberto ? alternar(linha.no.value) : linha.pai ? setFoco(linha.pai) : undefined),
      Enter: () => acionar(linha.no),
      " ": () => acionar(linha.no),
    };
    const acao = acoes[e.key];
    if (!acao) return;
    e.preventDefault();
    acao();
  };
  const desenhar = (nos: TreeNode[], nivel: number) =>
    nos.map((no) => {
      const temFilhos = !!no.children?.length;
      const aberto = abertos.includes(no.value);
      const i = linhas.findIndex((l) => l.no.value === no.value);
      const estado = withCheckboxes ? treeCheckState(no, marcados) : undefined;
      return (
        <li key={no.value} role="none">
          <div
            role="treeitem"
            data-value={no.value}
            tabIndex={atual === no.value ? 0 : -1}
            aria-level={nivel + 1}
            aria-expanded={temFilhos ? aberto : undefined}
            aria-selected={withCheckboxes ? undefined : escolhido === no.value}
            aria-checked={estado === undefined ? undefined : estado === "all" ? true : estado === "some" ? "mixed" : false}
            aria-disabled={no.disabled || undefined}
            onClick={() => {
              setFoco(no.value);
              if (!withCheckboxes && temFilhos) alternar(no.value);
              if (withCheckboxes || !(leavesOnly && temFilhos)) acionar(no);
            }}
            onKeyDown={(e) => aoTeclar(e, i)}
            aria-keyshortcuts={onMove && !no.disabled ? "Alt+ArrowUp Alt+ArrowDown" : undefined}
            data-drop={alvo?.value === no.value ? alvo.onde : undefined}
            data-dragging={arrastado === no.value || undefined}
            {...(onMove && !no.disabled
              ? {
                  draggable: true,
                  onDragStart: (e: DragEvent<HTMLDivElement>) => {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", no.value);
                    setArrastado(no.value);
                  },
                  onDragEnd: () => {
                    setArrastado(null);
                    setAlvo(null);
                  },
                }
              : {})}
            onDragOver={(e) => {
              if (!arrastado || arrastado === no.value) return;
              const deArrastado = nivelDe(arrastado);
              const caixa = e.currentTarget.getBoundingClientRect();
              const onde = nivel === deArrastado - 1 ? "inside" : nivel === deArrastado ? (e.clientY < caixa.top + caixa.height / 2 ? "before" : "after") : null;
              if (!onde || !canDrop(arrastado, onde === "inside" ? no.value : paiDe(no.value))) return;
              e.preventDefault();
              if (alvo?.value !== no.value || alvo.onde !== onde) setAlvo({ value: no.value, onde });
            }}
            onDrop={(e) => {
              e.preventDefault();
              soltar();
            }}
            {...getStyles("node", { "--tree-level": nivel })}
          >
            <span
              aria-hidden
              onClick={(e) => {
                if (!temFilhos) return;
                e.stopPropagation();
                alternar(no.value);
              }}
              {...getStyles("chevron")}
            >
              {temFilhos && <Icon name="chevron-right" size="sm" />}
            </span>
            {withCheckboxes && (
              <input
                type="checkbox"
                tabIndex={-1}
                aria-hidden
                readOnly
                checked={estado === "all"}
                ref={(el) => {
                  if (el) el.indeterminate = estado === "some";
                }}
                {...getStyles("check")}
              />
            )}
            <span {...getStyles("label")}>{no.label}</span>
            {hasContent(no.rightSection) && <span {...getStyles("rightSection")}>{no.rightSection}</span>}
          </div>
          {temFilhos && aberto && <ul role="group" {...getStyles("group")}>{desenhar(no.children ?? [], nivel + 1)}</ul>}
        </li>
      );
    });
  return (
    <ul ref={setRaiz} role="tree" aria-multiselectable={withCheckboxes || undefined} data-flat={data.every((n) => !n.children?.length) || undefined} {...rest} {...getStyles("root")}>
      {desenhar(data, 0)}
    </ul>
  );
}
