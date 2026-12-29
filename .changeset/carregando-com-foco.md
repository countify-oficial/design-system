---
"@countify-oficial/tokens": patch
"@countify-oficial/core": patch
---

Button e ActionIcon (web) com `loading`, e as setas da Pagination no fim, não perdem mais o foco. No toque, os botões reagem ao dedo. A opção alcançada pelas setas do teclado tem contorno, e o trilho do Switch desligado aparece melhor.

Ao atualizar: nesses casos o botão usa `aria-disabled` no lugar de `disabled`. Um teste que confere `toBeDisabled()` durante o carregamento deve conferir `aria-disabled` ou `aria-busy`.
