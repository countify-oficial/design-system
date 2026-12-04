---
"@countify-oficial/core": patch
---

Correções da revisão das telas lado a lado:

- PageTabs: Alt + seta muda a aba de lugar sem perder o foco; a aba da frente mantém o traço dela mesmo marcada com `paired`.
- SplitView: a altura das duas telas se ajusta quando o que está acima muda de tamanho (a barra de rolagem das abas, um aviso); os `onDragEnter`, `onDragOver` e `onDragLeave` de quem usa voltam a ser chamados; sem a regra global com `:has`, e o solto vale até a base da janela mesmo com pouco conteúdo.
- Splitter: arrastar a alça não seleciona mais o texto dos painéis.
- SearchInput: com várias buscas montadas, o atalho vai para a que está à vista e, com duas telas lado a lado, para a da tela em foco.
- AppShell.Sidebar: a marca escrita direto no JSX não faz o menu desenhar duas vezes.
- Pede React 19.2 ou mais novo (usa `useEffectEvent`).
