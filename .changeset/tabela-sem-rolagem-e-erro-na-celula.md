---
"@countify-oficial/core": patch
"@countify-oficial/tokens": patch
---

Tabela: a moldura só rola para baixo quando há `maxHeight`. Campo de tabela (`variant="cell"`) com erro não aumenta a linha: vazio, a mensagem fica dentro do campo; com texto, numa bolha em cima ao focar ou passar o cursor. Tokens: o lugar da barra de rolagem da página fica sempre reservado (`scrollbar-gutter: stable`), para a escala não trocar entre a página que rola e a que não rola.
