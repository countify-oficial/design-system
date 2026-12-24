---
"@countify-oficial/core": minor
---

DataTable `pageSize="fit"`: a página enche a janela de verdade. Conta a altura de cada linha (uma linha de duas alturas não encolhe mais a tabela toda), mostra inteira a lista que cabe sem as páginas embaixo, mede de novo em qualquer página quando a janela, a largura ou o zoom mudam, e também quando a tabela que nasceu escondida aparece (aba interna). A própria tabela evita o vai e vem das linhas de alturas diferentes: quem busca no servidor só passa `pageSize="fit"` e guarda o `onPageSizeChange`. MasterDetail `panel` e SplitView: a altura até a base da janela respeita o zoom do painel.
