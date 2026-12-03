---
"@countify-oficial/tokens": minor
"@countify-oficial/provider": minor
"@countify-oficial/core": minor
"@countify-oficial/dates": minor
"@countify-oficial/notifications": minor
---

Adaptação a telas, toque e janela baixa. A densidade compacta só entra com mouse; no toque, os alvos têm 44. A moldura do computador (`AppShell`) começa em 600, e não em 768; celular deitado fica com as abas. Janela baixa: cabeçalho 48 e margem 16. Letras em rem. `Modal` e `Drawer` rolam só o meio e ganham `footer`; desviam do teclado virtual. `DataTable` ganha `narrowLayout="list"` e `hideWhenNarrow`; `SimpleGrid`, `minColWidth`. `HoverCard` abre no toque e o segundo toque edita a célula do `DataGrid`. `FloatingWindow` volta a se arrastar pelo título. Aviso com ação não some sozinho. Atalhos do período e "+N mais" não dependem mais da ordem dos estilos. Novos `breakpoints` (xs, md, xl) e `shortWindow`.

Peças novas: `FilterBar` (busca e filtros), `FormFooter` (barra de salvar) e `MasterDetail` (lista e detalhe).

Ao atualizar: confira as telas entre 600 e 767, e troque no app as media queries que repetem o corte da moldura (`max-width: 767px`).
