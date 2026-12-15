---
"@countify-oficial/core": minor
---

DataTable: `pageSize="fit"` põe na página as linhas que cabem na janela, sem rolar a página; refaz a conta ao mudar o tamanho da janela e avisa o número em `onPageSizeChange` (em `manual`, para buscar no servidor).

Na tabela com seleção, a régua da barra de ações saiu do fluxo: ela ganhava o vão da coluna e a página com `fit` passava uns pixels do fim da janela.
