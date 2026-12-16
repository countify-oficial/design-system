---
"@countify-oficial/core": patch
---

DataTable: a coluna com `width` manda na largura do campo da célula (`variant="cell"`). A largura natural do `<input>` (uns 20 caracteres) passava por cima do `width` e alargava a tabela além do cartão; agora o campo cresce só até a largura da coluna, e o `width` vale também como mínimo. Colunas sem `width` e a ficha do celular (`narrowLayout="list"`) não mudam.
