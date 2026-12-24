# Proporção da tela (`referenceScreen` no CountifyProvider)

- **Status:** aprovada na revisão de 24/12/2026, com as três correções dela no texto (as duas escritas dos cortes, o fio das tabelas e a troca de monitor)
- **Pedido por:** o dono, em 24/12/2026 (todo notebook e monitor com o mesmo tamanho proporcional da tela dele, exato, para menos e para mais)
- **Pacotes:** tokens, hooks, provider, core, charts e dates

## O que é

O app diz a tela em que foi desenhado, e em qualquer outro monitor tudo sai no mesmo tamanho proporcional, com as mesmas informações à vista.

## API

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `referenceScreen` | `{ width: number; height: number }` | — | A tela de referência, em px do CSS. Sem ela, nada muda |

- **Escala** = o menor entre `screen.width ÷ width` e `screen.height ÷ height`. Sem piso nem teto. Só com `(pointer: fine)`: celular e tablet de toque ficam em 1.
- **Monitor, e não janela:** janela menor ou duas lado a lado mantêm a letra e usam o desenho estreito; o zoom da pessoa continua por cima. Mudou de monitor, recalcula: quando a media query do monitor deixa de valer, e quando a janela muda de tamanho ou volta ao foco.
- Um provedor dentro de outro, sem `referenceScreen`, segue a escala do de fora.
- `useScreenScale()` (hooks) dá a escala a quem compara largura medida com um número.

## Como funciona

1. **Tokens:** todo token em px vira `calc(N * var(--cf-px))`, com `--cf-px: calc(1px * var(--cf-scale, 1))`; a letra da raiz é `calc(1rem * var(--cf-scale, 1))` (em porcentagem, os navegadores põem um mínimo de 9 px). O provedor só grava `--cf-scale` no `<html>`. Bordas e anel de foco não ficam abaixo de 1 px. O fio é de pixel inteiro (o navegador arredondaria o quebrado para baixo): nas linhas da tabela, na lista de registros e no cartão, o que ele passa da proporção, ou falta, sai do recuo, senão uma lista comprida teria uma linha a menos, ou a mais num monitor grande.
2. **Cortes por tamanho da janela:** `@media (min-width: 768px)` olha a janela real, e a letra compacta somaria outra redução. Com escala diferente de 1, o provedor reescreve os números de `min/max-width/height` nas regras já carregadas (e nas que chegarem depois), só para `screen`; o `useMediaQuery` faz a mesma conta. Vale nas duas escritas: `(min-width: 768px)`, a do código, e `(width >= 768px)`, a que o build de um app grava. `@container` passa a usar rem.
3. **Números passados pelas telas** (largura de coluna, `minColWidth`, tamanho de janela, painel e gráfico): os componentes multiplicam por `--cf-px`. As comparações com 600 e 768 medidos usam `useScreenScale()`.
4. **Campos:** o navegador arredonda a largura natural do `<input>` em cada tamanho de letra (de −13% a +8%), e uma tabela com campos deixava de caber. Com escala, o provedor mede a largura natural na letra de referência, no peso normal e no do nome da linha (a primeira coluna, mais larga), e a fixa em `em` (`contain-intrinsic-inline-size`).
5. **Impressão e PDF:** `@media print` volta `--cf-scale` a 1, e os cortes de `print` são os originais.

Por que não o `zoom` do CSS: ele não muda `100dvh`, os `@media` nem as contas de posição (arrasto, listas suspensas), que teriam de ser corrigidas uma a uma e diferem entre os navegadores.

## Na mesma versão: a conta das linhas (`pageSize="fit"`)

A tabela mede antes de a letra carregar, ou antes de a tela trocar as colunas, conta 20 linhas de ficha e não refaz a conta quando volta a ser tabela. Passa a medir de novo quando as letras terminam de carregar e quando a forma muda com as mesmas linhas.

## Plataformas

Web e Electron: ok. Celular (React Native): N/A, não há monitor de referência.

## Requisitos ASVS atendidos

| ID ASVS | Como o componente cumpre | Teste que prova |
|---|---|---|
| V3.4.3 | A escala entra pelo CSSOM (`style.setProperty`, `mediaText`): nenhum `<style>` nem script inline, e a CSP do app não muda | o de `referenceScreen` |

## Critérios para dar como pronto

- [x] Em 1800×1169, as mesmas medidas da 0.27.2 em todos os elementos, no Chrome e no WebKit.
- [x] Nos outros 13 tamanhos, de 800×600 a 7680×4320, em Empresas, Produtos, Recebidos e uma ficha do ERP: a mesma quantidade de linhas da referência; o tamanho de cada elemento × a escala, com até 1 px de diferença; na posição, some-se o arredondamento dos fios acima dele. Medido no ERP montado (`vite build`), e não no de desenvolvimento nem no Storybook. Medido em 24/12/2026: a posição desvia até 1,4 px no Chrome e 2,3 no WebKit até o 4K, e até 3,7 px em 5K e 8K; os blocos que somam vários arredondamentos passam de 1 px.
- [x] Zoom de 125% e 150% aumenta a letra (Chrome); a lista suspensa e a busca abrem no lugar; o menu vai até embaixo. A dica não foi medida com zoom.
- [ ] Janela levada de um monitor a outro, com dois monitores de verdade: a escala muda sem recarregar.
- [x] Impressão (Chrome) igual à da 0.27.2 no Mac. Num monitor 4:3, como 800×600, a lista leva as linhas que estão na tela, que são mais.
- [ ] À mão no Safari, que o Playwright não alcança: imprimir uma lista e dar zoom de 125%. Na mesma hora do teste com dois monitores.
- [x] Toque: nada muda.
- [x] Tabela com a letra atrasada igual à tabela com a letra pronta; lista de 8 a 20 linhas aberta direto cabe na janela.
- [ ] A regra em [codigo.md](../codigo.md), `pnpm check` passando e changeset escrito.

## Limites conhecidos

- **Firefox:** o `screen.width` dele encolhe com o zoom da pessoa, e a escala desfaz o zoom. O zoom próprio do app (`SplitView`) continua funcionando.
- **iPad com mouse ou trackpad:** se o Safari dele responder `pointer: fine`, a escala vale lá também. Não verificado.
- **Letra pequena:** 800×600 dá 44% e letra de 6,7 px, abaixo do que se lê bem. Escolha do dono, avisado do número.
- **Clique:** nas telas pequenas os alvos ficam abaixo de 24 px (WCAG 2.5.8), pela mesma escolha.

## Fora do escopo

Piso de letra, densidade por monitor e desenho próprio para tela pequena: o dono dispensou.
