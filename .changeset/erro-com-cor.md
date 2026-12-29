---
"@countify-oficial/tokens": minor
"@countify-oficial/core": minor
"@countify-oficial/native": minor
---

Erro com cor e ícone próprios: o tom `down` tem fundo vermelho claro (`downTint`) no Alert, no Badge e no ThemeIcon, e o ícone `error`, um octógono, no Alert e no EmptyState de erro. Antes, o fundo era o cinza do chip e o ícone, o mesmo triângulo da atenção.

Ao atualizar: quem monta um tema próprio precisa informar `downTint`.
