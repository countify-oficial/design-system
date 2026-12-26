---
"@countify-oficial/core": patch
"@countify-oficial/native": patch
---

DataTable: quando a ação da barra desmarca as linhas, o foco volta à caixa da primeira que estava marcada, ou de quem ficou no lugar dela. Vale também para o botão que some ou se apaga com a ação, e para a janela de confirmação. Antes a barra sumia com o foco, e o teclado recomeçava do alto da página. Quem já foi para outro lugar fica onde está.

Modal e Drawer: se o botão que abriu saiu da página ou se apagou, o foco sai da janela ao fechar. Antes ficava nela enquanto ela sumia, e outro Enter confirmava de novo.

AppShell: no menu de baixo, em 360 de largura, "Produtos" aparece inteiro, e não "Produt…".
