---
"@countify-oficial/core": minor
"@countify-oficial/native": minor
"@countify-oficial/hooks": minor
"@countify-oficial/provider": minor
---

Quatro padrões do GitHub Primer. Carregando só depois de 1 s: `delay` (ms) no `SkeletonLoader` (padrão 1000), no `Skeleton` e no `Loader` (padrão 0); enquanto espera, guarda o lugar invisível e segue com `aria-busy`; os blocos do `loading` da `DataTable` também esperam 1 s; hook novo `useDelay`. DataTable (web): célula vazia em branco (sem "—"), começa ordenada pela primeira coluna `sortable` (crescente; `defaultSort={null}` começa sem ordem), `paginated` liga 20 por página (com `pageSizeOptions`, 20 se for uma delas), `density` ("condensed" | "normal" | "spacious", também na `Table`), `error` e `onRetry` mostram a falha no corpo. Falha numa parte da tela: `EmptyState variant="error"` com `onRetry` ("Tentar de novo") e mensagem nova `loadFailed` ("Esta parte não carregou"). `Anchor` sublinhado por padrão (`underline="always"`); o `Breadcrumbs` tira o sublinhado dos links do caminho. Badge e Indicator: contagem indisponível não aparece (nunca "0").
