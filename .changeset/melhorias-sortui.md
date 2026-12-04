---
"@countify-oficial/core": minor
"@countify-oficial/native": minor
"@countify-oficial/provider": minor
"@countify-oficial/dates": minor
"@countify-oficial/dropzone": patch
---

Melhorias do protótipo de 04/12/2026:

- Select, MultiSelect e Combobox: `description` embaixo de cada opção, e a busca procura nela.
- Menu: `Menu.Sub` (submenu), `Menu.CheckboxItem` e `Menu.RadioGroup`/`Menu.RadioItem`, que não fecham o menu ao marcar; no celular o submenu abre dentro da folha com Voltar. O Tab fecha o menu; Esc no menu de contexto devolve o foco.
- DataTable: linha que abre (`expandedRowContent`) e linhas por página (`pageSizeOptions`, "1–25 de 412"); a Table não deixa as regras de linha vazarem para tabela aninhada.
- Calendar, DatePicker, DateInput e DateTimePicker: o título leva aos meses e aos anos (`defaultLevel`, `maxLevel`).
- Tooltip: `shortcut` com as teclas em Kbd (⌘ ⇧ ⌥ no Mac).
- Meter: barra em partes (`sections`, `axis`).
- Novos: `Attachment` e `FileIcon`, `ChangeList`, e a conversa (`Bubble`, `Message`, `Trace`, `ChatComposer`, `MessageScroller`).
- SkeletonLoader: formas de ficha (`form`) e de tabela (`table`).
- Pill: nome comprido quebra a linha; PillsInput com o mesmo respiro nos quatro lados.
- Provider: textos novos, `formatBytes` e `fileKind`.
