# RecordList

- **Status:** feita
- **Pedido por:** o dono, em 23/12/2026, ao escolher o desenho da lista com o item ao lado
- **Pacote:** core

## O que é

Uma lista de registros em duas linhas, em grupos, para abrir um por vez ao lado (`MasterDetail variant="panel"`) e marcar vários. É o que a `DataTable` não faz numa coluna estreita: ela viraria uma ficha por linha.

## API

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `groups` | `RecordListGroup[]` | — | Os registros, na ordem, em grupos com ou sem nome; o vazio some |
| `active` | `string \| null` | — | O registro aberto |
| `onOpen` | `(id) => void` | — | Clique, Enter ou espaço |
| `selectedIds`, `onSelectedIdsChange` | `string[]`, `(ids) => void` | — | Os marcados; com a segunda, cada linha com `selectLabel` tem uma caixa; a que não se marca vai sem ele, e o texto dela continua na coluna das outras |
| `selectionLabel`, `selectionActions` | `ReactNode` | — | A barra dos marcados: quantos são e o que se faz com eles |
| `selectionPosition` | `top \| bottom` | `top` | A barra no alto da lista ou presa embaixo |

A linha abre o registro e só a caixa marca: conferir um não muda os marcados. Uma parada no Tab para a lista toda; setas, Home e End andam entre as linhas, e o Tab seguinte vai à caixa da linha.

## Plataformas

Web e Electron: ok. Celular: N/A, a lista é um `FlatList` da tela, com as linhas do próprio app.

## Requisitos ASVS atendidos

| ID ASVS | Como o componente cumpre | Teste que prova |
|---|---|---|
| V3.2.2 | Título, descrição e rótulos entram como filhos do React, nunca como HTML | `RecordList.test.tsx`, "grupos com nome, o vazio some, e o aberto se anuncia" |

## Critérios para dar como pronto

- [x] Tudo o que [componentes.md](../componentes.md) pede.
- [x] Texto de fora mostrado como texto; nenhum HTML montado com ele.
- [x] Sem `eval`, script inline nem `<style>` injetado.
- [x] Nada guardado no navegador.
- [x] Sem dependência nova.
- [ ] `pnpm check` passando e changeset escrito.

## Fora do escopo

- Lista com milhares de linhas à vista: o app traz por página.
- Ordenar pelo cabeçalho: não há colunas; quem ordena é o app.
