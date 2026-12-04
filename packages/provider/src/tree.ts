import type { ReactNode } from "react";

export interface TreeNode {
  value: string;
  label: string;
  children?: TreeNode[] | undefined;
  disabled?: boolean | undefined;
  /** À direita da linha, no Tree (uma contagem, um Badge). */
  rightSection?: ReactNode;
}

/** As folhas (sem filhos) debaixo de um nó, ele incluído se for folha. */
export function treeLeaves(no: TreeNode): string[] {
  return no.children?.length ? no.children.flatMap(treeLeaves) : [no.value];
}

/** all: todas as folhas marcadas; some: algumas; none: nenhuma. */
export function treeCheckState(no: TreeNode, marcados: string[]): "all" | "some" | "none" {
  const folhas = treeLeaves(no);
  const n = folhas.filter((f) => marcados.includes(f)).length;
  return n === 0 ? "none" : n === folhas.length ? "all" : "some";
}

/** Estado do "Selecionar todos" para uma lista: all, none ou some (meio marcado). */
export const selectAllState = (todos: string[], marcados: string[]): "all" | "none" | "some" =>
  marcados.length === 0 ? "none" : todos.every((t) => marcados.includes(t)) ? "all" : "some";

/** Acha o nó pelo valor. */
export function findTreeNode(dados: TreeNode[], valor: string): TreeNode | undefined {
  for (const no of dados) {
    if (no.value === valor) return no;
    const achado = no.children ? findTreeNode(no.children, valor) : undefined;
    if (achado) return achado;
  }
  return undefined;
}

/** O caminho de rótulos até o valor ("Ceará / Fortaleza / Lume Jardins"). */
export function treePath(dados: TreeNode[], valor: string, caminho: TreeNode[] = []): TreeNode[] | undefined {
  for (const no of dados) {
    if (no.value === valor) return [...caminho, no];
    const achado = no.children ? treePath(no.children, valor, [...caminho, no]) : undefined;
    if (achado) return achado;
  }
  return undefined;
}

/**
 * A árvore com o nó levado para dentro de `pai` (null: a raiz), na posição `indice` da lista de filhos já sem ele.
 * Valor, pai ou o próprio nó como pai que não existem: a árvore volta como estava.
 */
export function moveTreeNode(dados: TreeNode[], valor: string, pai: string | null, indice: number): TreeNode[] {
  const no = findTreeNode(dados, valor);
  if (!no || pai === valor || (pai !== null && (!findTreeNode(dados, pai) || findTreeNode([no], pai)))) return dados;
  const sem = (nos: TreeNode[]): TreeNode[] => nos.filter((n) => n.value !== valor).map((n) => (n.children ? { ...n, children: sem(n.children) } : n));
  const pondo = (nos: TreeNode[]): TreeNode[] => nos.map((n) => (n.value === pai ? { ...n, children: inserir(n.children ?? []) } : n.children ? { ...n, children: pondo(n.children) } : n));
  const inserir = (nos: TreeNode[]) => [...nos.slice(0, indice), no, ...nos.slice(indice)];
  const limpa = sem(dados);
  return pai === null ? inserir(limpa) : pondo(limpa);
}

/** A menção que está sendo escrita antes do cursor ("@an" em "oi @an|"): onde começa e o que buscar. */
export function mentionQuery(texto: string, cursor: number, prefixo: string): { inicio: number; busca: string } | null {
  const antes = texto.slice(0, cursor);
  const i = antes.lastIndexOf(prefixo);
  if (i < 0) return null;
  const anterior = antes[i - 1];
  const busca = antes.slice(i + prefixo.length);
  if ((anterior !== undefined && !/\s/.test(anterior)) || /\s/.test(busca)) return null;
  return { inicio: i, busca };
}
