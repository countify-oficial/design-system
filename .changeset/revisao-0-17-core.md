---
'@countify-oficial/core': minor
---

Revisão da 0.17:

- **BREAKING (visual):** Tabs chips só vão de uma borda à outra da tela (abaixo de 600) com `bleed` no `Tabs.List`; antes valia sempre e vazava em cartões e quebrava o `grow`.
- ImageInput: o foco não cai na página (Remover passa ao "+ Foto"; a primeira foto, ao Trocar; enviando, os botões ficam parados com `aria-disabled`, inclusive o "+ Foto"); `onReject(file)` para o que não é de `accept`; erro sem texto do app mostra e anuncia "Não foi possível enviar"; `error` em JSX não vira `data-error="[object Object]"`; `accept` padrão sem HEIC (o iPhone já envia JPEG); `status` com os nomes do Attachment (`done`; `idle` continua valendo); Styles API como no InputBase (**BREAKING:** `root` agora é a div de fora; o quadro com os botões é `group`; novas: `label`, `required`, `description`, `error`); Trocar e Remover com o nome do campo para o leitor de tela; arrastar usa o `useFileDrop` (passar por um filho não apaga o destaque; arquivo solto com o campo parado não abre no navegador).
- reduceImage: WebP testado uma vez só; miniatura feita da imagem já reduzida, com suavização alta; canvas liberados depois do toBlob; `maxBytes` (padrão 40 MB); abre sem `imageOrientation` onde a opção dá erro.
- Button e UnstyledButton: `aria-disabled="true"` tem a cara do desligado.
- MasterDetail (`listHeader`) e Tree (`rightSection`): `false` e `""` não ligam o espaço deles.
- Tree: em alto contraste (forced-colors), o nó escolhido ganha contorno.
- PageHeader monta o título uma vez só; Attachment e ImageInput usam o `formatPercent` do provider.
