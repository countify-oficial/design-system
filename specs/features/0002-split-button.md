# SplitButton

- **Status:** feita
- **Pedido por:** o dono, em 23/12/2026 (um botão só, com as outras ações nos três pontos)
- **Pacote:** core

## O que é

A ação mais comum e, colado nela, o ⋯ com as outras. Já existia dentro do `PageHeader.More`; virou componente para servir em qualquer barra, com o mesmo desenho.

## API

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `aria-label` | `string` | — | O nome dos dois botões juntos |
| `children` | `ReactNode` | — | O botão principal, cheio |
| `menu` | `ReactNode` | — | As outras ações, em `Menu.Item` |
| `menuLabel` | `string` | "Mais ações" | O nome do ⋯ |
| `position` | a do `Menu` | `bottom-end` | Onde o menu abre |
| `closeOnMouseLeave` | `boolean` | `false` | Tirar o mouse do menu fecha |

## Plataformas

Web e Electron: ok. Celular: N/A, `Button.Group` com o último botão num `Menu.Target`.

## Requisitos ASVS atendidos

| ID ASVS | Como o componente cumpre | Teste que prova |
|---|---|---|
| V3.2.2 | Rótulos e itens entram como filhos do React, nunca como HTML | `RecordList.test.tsx`, "o principal age e o ⋯ abre as outras" |

## Critérios para dar como pronto

- [x] Tudo o que [componentes.md](../componentes.md) pede.
- [x] Texto de fora mostrado como texto; nenhum HTML montado com ele.
- [x] Sem `eval`, script inline nem `<style>` injetado.
- [x] Nada guardado no navegador.
- [x] Sem dependência nova.
- [x] `pnpm check` passando e changeset escrito.

## Fora do escopo

Botão principal em contorno: a divisória e os cantos foram desenhados para o cheio.
