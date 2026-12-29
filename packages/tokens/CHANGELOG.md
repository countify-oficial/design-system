# @countify-oficial/tokens

## 0.17.0

### Minor Changes

- 8c5b4bd: Erro com cor e ícone próprios: o tom `down` tem fundo vermelho claro (`downTint`) no Alert, no Badge e no ThemeIcon, e o ícone `error`, um octógono, no Alert e no EmptyState de erro. Antes, o fundo era o cinza do chip e o ícone, o mesmo triângulo da atenção.
  
  Ao atualizar: quem monta um tema próprio precisa informar `downTint`.

### Patch Changes

- 8c5b4bd: Button e ActionIcon (web) com `loading`, e as setas da Pagination no fim, não perdem mais o foco. No toque, os botões reagem ao dedo. A opção alcançada pelas setas do teclado tem contorno, e o trilho do Switch desligado aparece melhor.
  
  Ao atualizar: nesses casos o botão usa `aria-disabled` no lugar de `disabled`. Um teste que confere `toBeDisabled()` durante o carregamento deve conferir `aria-disabled` ou `aria-busy`.
- b19aa6c: O contorno de seleção, foco e erro tem a mesma espessura nos quatro lados, em todo componente e também com zoom. No Safari, em telas em que a proporção dava número quebrado, um lado saía mais grosso que o outro.
- 88efae3: O pacote diz a licença que o repositório já tem: MIT.

## 0.16.0

### Minor Changes

- cbd0d1e: CountifyProvider: `referenceScreen`, a tela em que o app foi desenhado. Em qualquer monitor com mouse, tudo sai no mesmo tamanho proporcional dela; o zoom da pessoa continua por cima. Sem a prop, nada muda. `useScreenScale()` dá a escala a quem compara uma largura medida com um número.
  
  `onFontsReady(fn)` (hooks) avisa quando a letra do app está pronta, para quem mede texto medir de novo.

## 0.15.0

### Minor Changes

- 99ef4fc: AppShell: no computador, só o corpo da tela rola, e o topo, o menu e o véu das janelas vão de borda a borda mesmo com a barra de rolagem à vista (Windows, Mac com mouse); a página não reserva mais o lugar da barra (`scrollbar-gutter`), e o rodapé do AuthLayout chega à borda. AppShell.TabBar: as abas do celular saem suavemente ao rolar para baixo e voltam ao rolar para cima perto do começo da página; o que se apoia nelas (FormFooter, ActionBar, a barra das marcadas) desce junto. Só o gesto da pessoa as esconde: a página que o programa rola, não. Tokens: duração `slower` (320 ms).

## 0.14.0

### Minor Changes

- e91987c: `Splash`: a abertura de um programa, com a marca no meio da tela desenhada pelo traço forma a forma (`pathLength={1}`, `data-step`) e preenchida; o grupo `data-spin` gira enquanto a carga continuar; `message` abaixo da marca; `delay` como o do `Loader`. Tokens novos: `duration.step` (80), `duration.trace` (440), `duration.spinSlow` (1200) e `easing.draw`. O `AppShell` entra suave (`duration.slow`).
  
  O `logo` do `AuthLayout` entra como bloco: sem a sobra de 4 px da linha de texto embaixo do desenho.
- 38e0623: Linha aberta de tabela (revisão de design da tela Preço): `Section size="subsection"` com o título no peso do texto (token `headings.subsection`, 17 e 15 no notebook) e mais perto do conteúdo; o detalhe da DataTable é um grupo com o nome da seta para o leitor de tela; a linha aberta não acende mais o contorno dos campos `cell` das tabelas de dentro; o botão do calendário do DateInput diz de que campo é ("Escolher data: Início").

## 0.13.2

### Patch Changes

- e067dd3: Tabela: a moldura só rola para baixo quando há `maxHeight`. Campo de tabela (`variant="cell"`) com erro não aumenta a linha: vazio, a mensagem fica dentro do campo; com texto, numa bolha em cima ao focar ou passar o cursor. Tokens: o lugar da barra de rolagem da página fica sempre reservado (`scrollbar-gutter: stable`), para a escala não trocar entre a página que rola e a que não rola.

## 0.13.1

### Patch Changes

- 834e99b: Caixa de marcar e opção (Checkbox e Radio) com 16 por padrão, no lugar de 22. Cabeçalho da tabela compacta nunca com menos de 8 em cima e embaixo. Barra de ações da DataTable: fica no meio da tabela (e não da janela), acima das abas do AppShell no celular, com a contagem separada dos botões por um traço. Ícone `trash` mais fino.

## 0.13.0

### Minor Changes

- 7ea6ceb: Switch mais delicado: trilho de 36 × 20 e bolinha de 14 (era 52 × 32 e 24). A área de clique passa a cobrir o trilho inteiro também no Safari, onde só um canto respondia.

## 0.12.0

### Minor Changes

- cb7c374: Cantos e espaços como o GitHub (decisão do dono em 11/12/2026). Letra e cores não mudam.
  
  - `radius` 3/6/6/12/12 (era 8/12/16/20/24) e `radiusFull` (`--cf-radius-full`) para o selo em pílula (`Badge`).
  - Botão e campo 32/36/40/44/48 (campo md 40) e recuo 8/12/12/16/16, iguais na densidade normal e na compacta.
  - Margem do computador 24 (era 32).
  - Caixa de marcar com canto 3; campo usa o recuo do seu tamanho; rótulo a 4 da caixa; `Section` e `Accordion separated`
    com 16; `AuthLayout` com recuo md.
  - Toque de 44 mantido no botão de ícone (web: área em volta no toque; celular: o `ActionIcon` fica com 44 e o `Button`
    ganha `hitSlop`).

## 0.11.0

### Minor Changes

- 01964cf: Tokens: no modo escuro, fundo #070B13, cartão, menu e folha no Marinho #111827, campo #1F283C, linha e contorno do campo #334155; no claro, linha #D0D5DD (o cartão e a tabela se perdiam no fundo). Borda grossa de 2px em telas de baixa densidade. Core: o Switch aceita o clique em cima da bolinha.

## 0.10.0

### Minor Changes

- f94f761: PageHeader.More: com `primary` (o Salvar), um botão dividido [ Salvar | ⋯ ] no canto direito, com divisória curta e o menu abrindo pela direita; sem `primary`, o ⋯ sozinho da altura dos botões. Os outros botões da página vão nele como Menu.Item. Mensagens novas `moreActions` ("Mais ações") e `pageActions` ("Ações da página"); ícone novo `dots`. Input, TextInput, Select, NumberInput, PillsInput e TagsInput: `variant="cell"`, o campo dentro da tabela como a célula de uma planilha (parado, só o texto; o contorno aparece ao passar o mouse na linha; no toque, sempre).

## 0.9.0

### Minor Changes

- 9ef628f: Contorno dos campos mais discreto: papel de cor novo `fieldBorder` (a linha da tabela no escuro, a borda do cartão no claro) em TextInput e demais campos do Input, PillsInput, PinInput, quadrado vazio do ImageInput e ChoiceField do native. Ao passar o mouse, o campo volta ao `controlBorder`; foco, erro e a caixa de marcar não mudam.

## 0.8.2

### Patch Changes

- Ícones `sun` e `moon`, para o botão de modo claro e escuro.

## 0.8.1

### Patch Changes

- be101dd: AppShell.Sidebar: o menu lateral desliza ao recolher e abrir, com os ícones parados no mesmo lugar (x e altura) e os nomes surgindo e sumindo aos poucos; ao fechar, o menu de ícones só entra no fim. A marca sozinha recolhe e abre, sem o ícone ao lado. O menu só rola na vertical. A faixa recolhida passou de 72 para 78, com o ícone no meio. Sem animação para quem pede menos movimento no sistema.

## 0.8.0

### Minor Changes

- Girador (`Loader`) com o círculo do logo: anel grosso e um quarto de volta em outro tom dando a volta (no accent, as cores do logo; nas outras cores, anel translúcido e arco cheio). `loaderStroke` passa a ser fração do tamanho (0,22), não mais 2,5 px.

- b68e44b: Peças que o ERP tinha por conta própria: `AuthLayout`, `AppShell.User`, `AppShell.More`, `ActionList`, `QrCode` e `OneTimeCodeInput`. `Container size` (560, 720, 1120, 1320, token `contentWidth`) e `align`; `Paper padding`, `Text breakWords`, `Grid align`. `FormFooter` encosta nas abas do celular e, com as abas, reserva o espaço do foco. Botão link sem recuo; título com foco do programa sem anel; cabeçalho do Modal e do Drawer sem papel de banner; `Spotlight` por cima de outra janela; busca do `FilterBar` cresce. `tokens/base.css` opcional e `appShellDesktopMedia`.

## 0.7.0

### Minor Changes

- 0852844: Adaptação a telas, toque e janela baixa. A densidade compacta só entra com mouse; no toque, os alvos têm 44. A moldura do computador (`AppShell`) começa em 600, e não em 768; celular deitado fica com as abas. Janela baixa: cabeçalho 48 e margem 16. Letras em rem. `Modal` e `Drawer` rolam só o meio e ganham `footer`; desviam do teclado virtual. `DataTable` ganha `narrowLayout="list"` e `hideWhenNarrow`; `SimpleGrid`, `minColWidth`. `HoverCard` abre no toque e o segundo toque edita a célula do `DataGrid`. `FloatingWindow` volta a se arrastar pelo título. Aviso com ação não some sozinho. Atalhos do período e "+N mais" não dependem mais da ordem dos estilos. Novos `breakpoints` (xs, md, xl) e `shortWindow`.
  
  Peças novas: `FilterBar` (busca e filtros), `FormFooter` (barra de salvar) e `MasterDetail` (lista e detalhe).
  
  Ao atualizar: confira as telas entre 600 e 767, e troque no app as media queries que repetem o corte da moldura (`max-width: 767px`).

## 0.6.0

### Minor Changes

- 35c2b8d: AppShell.Sidebar (web): menu lateral de 264 a partir de 768, com a marca do programa em cima, o menu que rola e a pessoa embaixo. NavLink ganhou `size="sm"`, a linha compacta (web e celular). Token novo: `appShell.sidebarWidth`.
- fe48e8d: Moldura completa do computador. `AppShell.Sidebar` recolhe (`collapsed` e `onCollapsedChange`) e os `NavLink` viram ícones que abrem os filhos ao lado; `AppShell.Body` e `AppShell.Topbar`; `PageTabs` para as telas abertas; `Spotlight.Trigger`, o botão de busca. `Icon name="star" variant="filled"` sai cheia (web e celular). `CountifyProvider density="normal"` desliga a densidade compacta; o padrão continua automático.

## 0.5.0

### Minor Changes

- fe5fdc5: Densidade compacta: no computador com janela pequena (até 1600 × 860, como o notebook de 1366 × 768), o tokens.css reduz letra (texto 15/14/13), títulos (página e número 24, seção 17), altura de botões e campos (sm/md 36/40), botão de ícone (36), linha de lista (48) e margem lateral (24). Em monitor grande e no celular, nada muda. A escala fica em `compactDensity`.

## 0.4.0

### Minor Changes

- c0873ed: O `tokens.css` põe a barra de rolagem do ScrollArea na página toda: `scrollbar-width: thin` e `scrollbar-color: var(--cf-color-border-strong) transparent` no `:root` e em cada modo (as duas herdam). Toda área que rola num app da Countify deixa a barra padrão do navegador.

## 0.3.0

### Minor Changes

- 5a0d5d0: Papel de cor `controlBorder` (contorno de controle): o texto 3 de cada modo, com 3:1 ou mais sobre os fundos, usado no contorno de campos, PinInput, PillsInput, seleção, caixa de marcar e opção. Na Table, `verticalSpacing` muda o espaço acima e abaixo das células (com 2, linhas mais baixas).

## 0.2.0

### Minor Changes

- dffe040: PageHeader (cabeçalho de página com o voltar e as ações), Section (título de seção com o "?" e o que vai à direita), HelpTip (o "?" de ajuda) e FilterChip (chip de filtro com seta), tirados da aplicação no countify-label. Tokens novos: screenHeaderHeight, pageTitleTracking, helpIconSize e filterChipChevronSize. Mensagem `help` no provider.
