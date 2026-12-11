---
"@countify-oficial/core": minor
---

- NavLink: o item ativo ganha um traço à esquerda.
- FilterBar: prop `actions` (a busca e as ações dividem a primeira linha; os filtros ficam na de baixo); a barra decide se está estreita pela própria largura, não pela da janela; sem filtro nenhum, não mostra o botão "Filtros".
- Menu e Popover: prop `closeOnMouseLeave` (fecha pouco depois de o cursor sair do alvo e do conteúdo). O `PageHeader.More` já vem com ela.
- Drawer: a folha (posição bottom) fecha arrastada para baixo pela alça ou pelo cabeçalho; o X fica mais longe da borda.
- DataTable: a coluna da caixa de marcar e a da seta com a largura de um fio (não 0), para não receber a sobra da tabela.
- Input e PillsInput `variant="cell"`: o texto do campo começa onde começa o título da coluna.
