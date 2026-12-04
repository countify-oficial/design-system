---
'@countify-oficial/core': minor
'@countify-oficial/provider': minor
'@countify-oficial/dropzone': patch
---

Ajustes da tela de produto e componentes novos.

- ImageInput (novo): uma foto, com escolher (câmera ou galeria no celular), arrastar e colar; Trocar, Remover, a barra de envio, o erro com "Tentar de novo" e só leitura. `reduceImage(file, { maxSide, thumbSide, quality })` reduz a foto e faz a miniatura no navegador (WebP ou JPEG), sem o EXIF.
- MasterDetail: espaço entre o cabeçalho do item e o conteúdo; `listHeader` (busca e botão acima da lista; a partir de 600, os dois cartões começam na mesma altura); o título do item agora é h2.
- PageHeader: `order` (1 ou 2; 2 é um h2 de 22); no celular, as ações a 12 do título.
- Tree: a seta só gira no nó aberto (antes todas pareciam abertas); recuo igual ao do NavLink; árvore sem filhos sem o espaço da seta (`data-flat`); escolhido como o NavLink ativo; `rightSection` em cada nó.
- DataTable: `stackWhenNarrow` na coluna (em lista, o nome em cima e o campo na largura toda) e `narrowTitle` na tabela (o título da ficha em lista).
- Switch: sem rótulo, fica em linha no começo (numa célula, embaixo do título da coluna).
- MultiSelect e TagsInput (PillsInput): a mesma altura dos outros campos; numa caixa estreita, o campo não desce para uma linha vazia.
- Combobox: a descrição da opção em até 2 linhas.
- Campo só leitura (readOnly) com cara de só leitura: sem o fundo, com a borda da divisória e o texto apagado.
- Card: abaixo de 768, o recuo para em 16.
- Tabs chips: abaixo de 600, a fileira rola de uma borda à outra da tela.
- provider: `TreeNode.rightSection`, `matchesAccept` (antes só no dropzone, que agora o reexporta) e as mensagens do ImageInput.
