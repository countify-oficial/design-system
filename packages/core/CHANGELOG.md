# @countify-oficial/core

## 0.35.0

### Minor Changes

- 8c5b4bd: Select, MultiSelect e Autocomplete (web): `loading`, `loadError` e `onRetry`, para as opções que vêm do servidor. A lista mostra "Buscando…" ou "Não foi possível buscar" com "Tentar de novo", também pelo teclado. O leitor de tela é avisado quando a busca não acha nada.
  
  Ao atualizar: a mensagem "Nada encontrado" agora é uma opção desabilitada da lista; um teste que conta `role="option"` passa a contá-la.
- 7f32db1: Chip.Group (web): `minColWidth` deixa os chips do mesmo tamanho, em colunas iguais e com o texto no centro, como os dias da semana. Sem ela, nada muda.
- 8c5b4bd: DataTable (web): a barra de seleção tem "Desmarcar", que tira também as marcas das outras páginas. A troca de página é anunciada ao leitor de tela.
- 8c5b4bd: Erro com cor e ícone próprios: o tom `down` tem fundo vermelho claro (`downTint`) no Alert, no Badge e no ThemeIcon, e o ícone `error`, um octógono, no Alert e no EmptyState de erro. Antes, o fundo era o cinza do chip e o ícone, o mesmo triângulo da atenção.
  
  Ao atualizar: quem monta um tema próprio precisa informar `downTint`.
- 8c5b4bd: FilterSelect (web): filtro de uma escolha para a FilterBar. Com poucas opções abre um menu; com mais de 12, ou vindas do servidor, abre com busca. Na folha da tela estreita vira um campo com rótulo, sem repetir os filtros em `sheet`.
- 8c5b4bd: Checkbox, Switch, Radio.Group e MultiSelect (web): `readOnly` mostra a escolha e recebe o foco, sem mudar.

### Patch Changes

- 8c5b4bd: Button e ActionIcon (web) com `loading`, e as setas da Pagination no fim, não perdem mais o foco. No toque, os botões reagem ao dedo. A opção alcançada pelas setas do teclado tem contorno, e o trilho do Switch desligado aparece melhor.
  
  Ao atualizar: nesses casos o botão usa `aria-disabled` no lugar de `disabled`. Um teste que confere `toBeDisabled()` durante o carregamento deve conferir `aria-disabled` ou `aria-busy`.
- b19aa6c: O contorno de seleção, foco e erro tem a mesma espessura nos quatro lados, em todo componente e também com zoom. No Safari, em telas em que a proporção dava número quebrado, um lado saía mais grosso que o outro.
- 88efae3: O pacote diz a licença que o repositório já tem: MIT.
- Updated dependencies [8c5b4bd]
- Updated dependencies [8c5b4bd]
- Updated dependencies [b19aa6c]
- Updated dependencies [8c5b4bd]
- Updated dependencies [8c5b4bd]
- Updated dependencies [8c5b4bd]
- Updated dependencies [88efae3]
  - @countify-oficial/provider@0.21.0
  - @countify-oficial/tokens@0.17.0
  - @countify-oficial/hooks@0.6.0
  - @countify-oficial/icons-tabler@0.1.1

## 0.34.0

### Minor Changes

- 195450c: `DataTable` (web): `verticalAlign="top"` alinha as células no alto da linha, para comparar lado a lado textos que quebram em alturas diferentes. O padrão continua no meio.

### Patch Changes

- ea942be: `DataTable` (web) em ficha: a caixa do campo não encosta mais no nome da coluna. No toque, o campo de célula desabilitado não mostra o contorno de quem se pode editar.
- a838e7b: Radio é redondo, com o ponto no meio, e não se confunde mais com a caixa de marcar. O tamanho e a área de toque são os mesmos.
- ca0b5c8: Radio.Group sem nenhuma opção escolhida mostra todas vazias. Antes, todas apareciam cheias, com o traço da caixa "algumas".
- f45e1ac: Select com `readOnly` mostra o valor sem abrir a lista nem limpar; o campo continua recebendo o foco. Antes, a propriedade era ignorada.

## 0.33.0

### Minor Changes

- 003ca76: ActionBar e as ações da DataTable: o que não cabe na largura vai para um ⋯ no fim da barra, do último botão para o primeiro. Se tudo cabe, nada muda. Antes a barra rolava de lado, e no celular a última ação só aparecia arrastando.
  
  Uma ação só não vai para o ⋯: se não cabe, o texto quebra a linha. Os botões precisam ser filhos diretos da barra ou de um fragmento; o que vem dentro de outro componente fica sempre à vista.

### Patch Changes

- 36c8122: DataTable: quando a ação da barra desmarca as linhas, o foco volta à caixa da primeira que estava marcada, ou de quem ficou no lugar dela. Vale também para o botão que some ou se apaga com a ação, e para a janela de confirmação. Antes a barra sumia com o foco, e o teclado recomeçava do alto da página. Quem já foi para outro lugar fica onde está.
  
  Modal e Drawer: se o botão que abriu saiu da página ou se apagou, o foco sai da janela ao fechar. Antes ficava nela enquanto ela sumia, e outro Enter confirmava de novo.
  
  AppShell: no menu de baixo, em 360 de largura, "Produtos" aparece inteiro, e não "Produt…".

## 0.32.0

### Minor Changes

- 298ce77: `CameraFrame`: a imagem da câmera com a moldura de mira, que fica verde e mostra o que acabou de somar (`badge`). `cameraFrameArea(video)` diz que pedaço do vídeo a moldura cerca, para o app recortar e ler. Só a aparência: câmera, permissão e leitura são do app.

### Patch Changes

- 44a22db: `Notifications` (web): o aviso não cobre mais o botão. Continua no lugar de sempre; com um botão embaixo dele, sobe até o primeiro espaço livre e procura de novo quando a tela rola, muda de tamanho ou de conteúdo. Sem espaço até o meio da tela, pode ficar por cima de um campo de digitar. O app não muda nada. Se a tela só tem botões, da altura toda, não há para onde subir e ele fica onde está.
  
  `Chip` e `SegmentedControl` (web): no Safari, a caixa de marcar por baixo do desenho passa a ter o tamanho dele, e não um canto de 12 por 12.
- ed82623: `MasterDetail` (panel): na tela estreita, quando um item toma o lugar do outro (`detailKey`), a página vai ao começo dele, com o título e o voltar à vista; ao lado da lista, só volta se o começo dele ficou para cima da janela. Antes, no Chrome do celular, ela rolava e escondia o título.

## 0.31.1

### Patch Changes

- f1aab5f: Campo de tabela (`variant="cell"`) no toque: o contorno vermelho do erro e o anel do foco voltam a aparecer; o contorno neutro, que lá fica sempre à vista, os cobria. DataTable em lista: a caixa do campo empilhado (`stackWhenNarrow`) fica na largura do nome da coluna, em vez de sair 12 para o lado.

## 0.31.0

### Patch Changes

- e637ff2: DataTable com `narrowLayout="list"`: a barra de rolagem que as próprias fichas fazem aparecer não conta mais na largura. Com barra de 15 px, a tabela com 602 a 616 px abria em fichas mesmo cabendo.
- 55ddf78: MasterDetail: na tela estreita, quando o item aberto saiu da lista (a loja concluída), voltar põe o foco na linha que ficou no lugar dele, ou na última, e a lista rola até lá. Antes a lista voltava ao começo e o teclado perdia o lugar. Vale para listas de linhas (`<li>`, como o `RecordList`).
- Updated dependencies [29a4650]
  - @countify-oficial/provider@0.20.0

## 0.30.0

### Minor Changes

- 4349798: O app pode dizer que dia é hoje, por exemplo o do servidor, com `today="2026-12-24"` no `CountifyProvider`. Ele vale para os calendários, os campos de data, o `DateLanes` e os grupos "hoje" e "ontem" dos avisos (`NotificationList`), no lugar do relógio do aparelho. Quem não passar nada continua como antes. `currentDay(today)` devolve a data dele.
- 2c96110: RecordList: a linha sem `selectLabel` fica sem a caixa de marcar, com o texto na mesma coluna das outras. Serve ao registro que não entra na ação em lote. Antes a caixa aparecia sem nome para o leitor de tela. O `descriptionEnd` comprido quebra a linha antes de passar da metade: na coluna estreita ele espremia a descrição.
  
  MasterDetail: `listFooter`, no `variant="panel"`, para os totais parados embaixo da lista.

### Patch Changes

- Updated dependencies [4349798]
  - @countify-oficial/provider@0.19.0

## 0.29.0

### Patch Changes

- Updated dependencies [90fa216]
  - @countify-oficial/provider@0.18.0

## 0.28.0

### Minor Changes

- cbd0d1e: CountifyProvider: `referenceScreen`, a tela em que o app foi desenhado. Em qualquer monitor com mouse, tudo sai no mesmo tamanho proporcional dela; o zoom da pessoa continua por cima. Sem a prop, nada muda. `useScreenScale()` dá a escala a quem compara uma largura medida com um número.
  
  `onFontsReady(fn)` (hooks) avisa quando a letra do app está pronta, para quem mede texto medir de novo.

### Patch Changes

- f527bff: MasterDetail, FormFooter e RecordList: em tela que rola, a barra de baixo encosta no fim da tela. Ela parava a um recuo do fim, e o conteúdo aparecia embaixo dela. No celular, o do MasterDetail também não aparece mais em volta do menu.
- 25ad565: DataTable `pageSize="fit"`: conta as linhas de novo quando a letra termina de carregar e quando as mesmas linhas passam de fichas a tabela. A lista curta aberta direto deixava de caber na janela.
- Updated dependencies [cbd0d1e]
  - @countify-oficial/tokens@0.16.0
  - @countify-oficial/hooks@0.5.0
  - @countify-oficial/provider@0.17.0

## 0.27.2

### Patch Changes

- 209f0e1: FilterBar: `stacked` põe os filtros na segunda linha também sem ações, para a barra ser igual para quem pode e para quem não pode adicionar. Desligada por padrão; a barra estreita não muda.
- 3ed1eec: Transition (Modal, Drawer, Dialog, ActionBar, FloatingWindow e LoadingOverlay): a janela que a tela manda fechar no instante em que termina de abrir fecha mesmo. Antes, ela podia ficar na frente de tudo, vazia, até recarregar a página.

## 0.27.1

### Patch Changes

- c987f0d: AppShell no celular: quando as abas de baixo saem ao rolar, o que se apoia nelas (FormFooter, ActionBar, a barra do detalhe e a das marcadas) desce mesmo até a base. A regra tinha um `:has()` dentro de outro, que o navegador descarta.
- 3a8cf2b: ActionBar: a barra mais larga que a janela (celular) rola de lado, e o último botão não fica mais fora da tela.
- e9f2c2f: MasterDetail `variant="panel"`: `onNarrowChange` avisa também quando a largura mudou com a tela escondida (outra aba do programa); e, no Safari, onde o clique não dá o foco ao botão, voltar do detalhe devolve o foco ao item que estava aberto.
- efbcf24: DataTable com `actions`: enquanto há linha marcada, a tabela guarda embaixo o lugar da barra de ações, e no fim da rolagem os botões de página aparecem inteiros. A quantidade de linhas do `pageSize="fit"` não muda ao marcar.
- e8dffe4: DataTable `pageSize="fit"`: com uma linha comprida ou mais alta que as outras, a tabela não troca mais de tamanho sem parar (numa janela alta, a tela caía); "Próxima" e os números abrem sempre a página pedida; e mudar o tamanho da janela aos poucos mantém à vista a linha em que a pessoa estava. A barra de rolagem que aparece por causa da própria tabela não conta mais como outra janela.
- 07ed95c: MasterDetail `variant="panel"` e SplitView: o aviso que aparece ou some acima deles entra na conta da altura. Antes, a página ganhava uma segunda barra de rolagem.
- 05a1617: NavLink na lista do MasterDetail `variant="panel"`: o traço do item aberto aparece de novo, desenhado por dentro; a borda do painel o cortava. O menu lateral não muda.

## 0.27.0

### Minor Changes

- 87af180: Accordion.Control: novo `aside`, à direita do título e fora do botão que abre (uma caixinha, uma ação); com ele, a seta vem antes do título.
- 99ef4fc: AppShell: no computador, só o corpo da tela rola, e o topo, o menu e o véu das janelas vão de borda a borda mesmo com a barra de rolagem à vista (Windows, Mac com mouse); a página não reserva mais o lugar da barra (`scrollbar-gutter`), e o rodapé do AuthLayout chega à borda. AppShell.TabBar: as abas do celular saem suavemente ao rolar para baixo e voltam ao rolar para cima perto do começo da página; o que se apoia nelas (FormFooter, ActionBar, a barra das marcadas) desce junto. Só o gesto da pessoa as esconde: a página que o programa rola, não. Tokens: duração `slower` (320 ms).
- 7700828: DataTable `pageSize="fit"`: a página enche a janela de verdade. Conta a altura de cada linha (uma linha de duas alturas não encolhe mais a tabela toda), mostra inteira a lista que cabe sem as páginas embaixo, mede de novo em qualquer página quando a janela, a largura ou o zoom mudam, e também quando a tabela que nasceu escondida aparece (aba interna). A própria tabela evita o vai e vem das linhas de alturas diferentes: quem busca no servidor só passa `pageSize="fit"` e guarda o `onPageSizeChange`. MasterDetail `panel` e SplitView: a altura até a base da janela respeita o zoom do painel.

### Patch Changes

- Updated dependencies [99ef4fc]
  - @countify-oficial/tokens@0.15.0
  - @countify-oficial/provider@0.16.2

## 0.26.0

### Minor Changes

- 3741b52: `DataTable`: a coluna aceita `wrap`, e o texto dela quebra em linhas em vez de alargar a tabela (o motivo de uma recusa, uma observação). Com `width`, a largura vale como mínimo.
- 3fe4617: `DataTable` em lista (`narrowLayout="list"`): o leitor de tela ouve o nome de cada coluna (antes, na tela estreita, só os valores); a célula vazia, ou com "—", some; a coluna com `topWhenNarrow` (o ⋯ das ações) fica na linha do nome; e a caixa que marca a página diz isso por escrito. `FilterBar`: `actions={null}` não conta como ação. `Modal`: uma linha acima do rodapé quando o meio rola. `Button`: no toque, a área de 44 de altura também nos tamanhos menores. `AppShell`: na barra de baixo, o nome comprido termina em "…".
- f80618b: `RecordList` (novo): registros em duas linhas, em grupos, para ficar ao lado do detalhe, com o aberto em destaque, caixas de marcar e a barra dos marcados no alto ou embaixo. `MasterDetail variant="panel"`: a lista e o item num cartão só, até a base da janela, cada lado com a rolagem dele e a barra de ações (`footer`) presa embaixo do item; com menos de 768 de área, um de cada vez.
- f80618b: `SplitButton` (novo): a ação mais comum e, colado nela, o ⋯ com as outras, com a divisória curta do `PageHeader.More`, que agora o usa.
- 3fb08ab: `Tabs variant="line"`: abas sublinhadas, alinhadas ao texto de cima e coladas numa lista. `ActionList flush`: sem o recuo dos lados, alinhada ao resto do conteúdo.

### Patch Changes

- b1b830b: Celular estreito. Campo de tabela (`variant="cell"`): o balão do erro quebra a linha e fica dentro da janela, também perto da borda, na última linha e com a tabela rolada, sem aumentar a altura da linha. `Tabs`: a fileira que rola mostra inteira a aba aberta, também a que já abre pelo valor inicial. `Alert`: a palavra comprida sem espaço quebra em vez de alargar a página.
- 8d14f40: `DataList`: o valor com mais de uma linha ganha espaço em cima e embaixo, em vez de encostar na borda do par. O par de uma linha continua com a mesma altura.
- f80618b: `FilterBar`: na barra estreita, o botão "Filtros" fica ao lado da busca, e não numa linha só dele; só com `sheet`, sem filtros em linha, o botão aparece em qualquer largura (antes, os filtros sumiam na tela larga). `DataTable`: `wrap` vale também para a primeira coluna.
- ca18f08: `DataTable` com `narrowLayout="list"` e campo `variant="cell"`: na lista, todos os valores terminam na mesma linha, com o ícone do campo (seta, calendário, limpar) num lugar próprio à direita. Antes, cada valor parava num lugar, conforme o ícone. A lista sem campo de célula não muda.
- 420038d: AppShell: com o menu recolhido e a tela baixa, os itens fora de vista não fazem mais a página rolar.
- 3dc23b6: `DataTable`: na coluna com `width`, o `Text truncate` comprido corta com "…" em vez de alargar a coluna (a tabela com `narrowLayout="list"` virava lista num monitor largo). Em lista, esse texto quebra e aparece inteiro.

## 0.25.6

### Patch Changes

- 27709a3: DataTable em lista (ficha): o campo da célula que não cabe ao lado do nome da coluna desce para a linha de baixo e ocupa o espaço que sobra, em vez de cortar o valor (Select e data com `variant="cell"` no celular). A tabela larga não muda.

## 0.25.5

### Patch Changes

- f7827c7: DataTable com `narrowLayout="list"`: em lista, mede de novo a largura das colunas e volta a tabela quando elas cabem. Antes, uma medida larga passageira (fonte carregando, linhas de exemplo) a deixava em lista para sempre.

## 0.25.4

### Patch Changes

- c20befb: DataTable em lista: o valor dos campos da ficha encosta na direita, como os outros valores (o campo empilhado, `stackWhenNarrow`, segue à esquerda).

## 0.25.3

### Patch Changes

- 59949c4: DataTable com `narrowLayout="list"`: vira lista também quando as colunas não cabem na moldura, e não só abaixo de 600 px. A raiz ganha `data-list` enquanto está em lista.

## 0.25.2

### Patch Changes

- 07cd516: DataTable: a coluna com `width` manda na largura do campo da célula (`variant="cell"`). A largura natural do `<input>` (uns 20 caracteres) passava por cima do `width` e alargava a tabela além do cartão; agora o campo cresce só até a largura da coluna, e o `width` vale também como mínimo. Colunas sem `width` e a ficha do celular (`narrowLayout="list"`) não mudam.

## 0.25.1

### Patch Changes

- Updated dependencies
  - @countify-oficial/hooks@0.4.0
  - @countify-oficial/provider@0.16.1

## 0.25.0

### Minor Changes

- bbd69e5: Select, MultiSelect e Autocomplete: `filter={false}` para opções que já vêm filtradas do servidor, e `onSearchChange` (Select e MultiSelect) com o texto da busca. A escolhida que sai da lista da busca de agora continua com o nome.
  
  Select com busca: a primeira tecla troca o nome da escolhida pela busca, em vez de somar, também no Safari (que às vezes desfaz a seleção do clique).
- 02669c1: DataTable: `pageSize="fit"` põe na página as linhas que cabem na janela, sem rolar a página; refaz a conta ao mudar o tamanho da janela e avisa o número em `onPageSizeChange` (em `manual`, para buscar no servidor).
  
  Na tabela com seleção, a régua da barra de ações saiu do fluxo: ela ganhava o vão da coluna e a página com `fit` passava uns pixels do fim da janela.

### Patch Changes

- 39dd915: Tabela: quando a barra de rolagem horizontal fica por cima do conteúdo (macOS, celular), a área de rolagem reserva um espaço embaixo para ela não cobrir a última linha.

## 0.24.1

### Patch Changes

- 4ea9c97: Leitor de tela: o "Carregando" do SkeletonMask, do SkeletonLoader e do Splash entra um instante (100 ms) depois da região de aviso, para ser anunciado; o SkeletonLoader deixa de ter aria-busy na própria região, que calava o aviso.

## 0.24.0

### Minor Changes

- e91987c: `Splash`: a abertura de um programa, com a marca no meio da tela desenhada pelo traço forma a forma (`pathLength={1}`, `data-step`) e preenchida; o grupo `data-spin` gira enquanto a carga continuar; `message` abaixo da marca; `delay` como o do `Loader`. Tokens novos: `duration.step` (80), `duration.trace` (440), `duration.spinSlow` (1200) e `easing.draw`. O `AppShell` entra suave (`duration.slow`).
  
  O `logo` do `AuthLayout` entra como bloco: sem a sobra de 4 px da linha de texto embaixo do desenho.
- 38e0623: Linha aberta de tabela (revisão de design da tela Preço): `Section size="subsection"` com o título no peso do texto (token `headings.subsection`, 17 e 15 no notebook) e mais perto do conteúdo; o detalhe da DataTable é um grupo com o nome da seta para o leitor de tela; a linha aberta não acende mais o contorno dos campos `cell` das tabelas de dentro; o botão do calendário do DateInput diz de que campo é ("Escolher data: Início").

### Patch Changes

- Updated dependencies [e91987c]
- Updated dependencies [38e0623]
- Updated dependencies [58a5d48]
  - @countify-oficial/tokens@0.14.0
  - @countify-oficial/provider@0.16.0

## 0.23.1

### Patch Changes

- d2c24f0: Campo como célula de tabela (`variant="cell"`): na coluna `numeric` o valor fica à direita, debaixo do título; o botão do canto (o calendário da data) aparece só na linha sob o mouse ou no campo com foco, e some no campo desabilitado ou só de leitura. DateInput pede a largura de uma data (11ch), não a de 20 letras: a coluna da data fica estreita e, no formulário, o campo continua ocupando a linha.

## 0.23.0

### Minor Changes

- fb3651a: PinInput: `centered` põe as caixas no meio (telas de entrada), e elas continuam encolhendo no espaço estreito; `groupSize` põe um traço a cada N caixas (o código de 6 fica 123–456), fora do valor e do leitor de tela.

## 0.22.2

### Patch Changes

- 67f598b: AuthLayout: o cartão do login ganha 32 px de recuo no notebook e no monitor (era 16, o conteúdo ficava colado na borda); abaixo de 768 continua em 16.

## 0.22.1

### Patch Changes

- e067dd3: Tabela: a moldura só rola para baixo quando há `maxHeight`. Campo de tabela (`variant="cell"`) com erro não aumenta a linha: vazio, a mensagem fica dentro do campo; com texto, numa bolha em cima ao focar ou passar o cursor. Tokens: o lugar da barra de rolagem da página fica sempre reservado (`scrollbar-gutter: stable`), para a escala não trocar entre a página que rola e a que não rola.
- Updated dependencies [e067dd3]
  - @countify-oficial/tokens@0.13.2

## 0.22.0

### Minor Changes

- f5a8016: - NavLink: o item ativo ganha um traço à esquerda.
  - FilterBar: prop `actions` (a busca e as ações dividem a primeira linha; os filtros ficam na de baixo); a barra decide se está estreita pela própria largura, não pela da janela; sem filtro nenhum, não mostra o botão "Filtros".
  - Menu e Popover: prop `closeOnMouseLeave` (fecha pouco depois de o cursor sair do alvo e do conteúdo). O `PageHeader.More` já vem com ela.
  - Drawer: a folha (posição bottom) fecha arrastada para baixo pela alça ou pelo cabeçalho; o X fica mais longe da borda.
  - DataTable: a coluna da caixa de marcar e a da seta com a largura de um fio (não 0), para não receber a sobra da tabela.
  - Input e PillsInput `variant="cell"`: o texto do campo começa onde começa o título da coluna.

## 0.21.2

### Patch Changes

- 834e99b: Caixa de marcar e opção (Checkbox e Radio) com 16 por padrão, no lugar de 22. Cabeçalho da tabela compacta nunca com menos de 8 em cima e embaixo. Barra de ações da DataTable: fica no meio da tabela (e não da janela), acima das abas do AppShell no celular, com a contagem separada dos botões por um traço. Ícone `trash` mais fino.
- Updated dependencies [834e99b]
  - @countify-oficial/tokens@0.13.1

## 0.21.1

### Patch Changes

- 7ea6ceb: Switch mais delicado: trilho de 36 × 20 e bolinha de 14 (era 52 × 32 e 24). A área de clique passa a cobrir o trilho inteiro também no Safari, onde só um canto respondia.
- Updated dependencies [7ea6ceb]
  - @countify-oficial/tokens@0.13.0
  - @countify-oficial/provider@0.15.1

## 0.21.0

### Minor Changes

- cb7c374: Cantos e espaços como o GitHub (decisão do dono em 11/12/2026). Letra e cores não mudam.
  
  - `radius` 3/6/6/12/12 (era 8/12/16/20/24) e `radiusFull` (`--cf-radius-full`) para o selo em pílula (`Badge`).
  - Botão e campo 32/36/40/44/48 (campo md 40) e recuo 8/12/12/16/16, iguais na densidade normal e na compacta.
  - Margem do computador 24 (era 32).
  - Caixa de marcar com canto 3; campo usa o recuo do seu tamanho; rótulo a 4 da caixa; `Section` e `Accordion separated`
    com 16; `AuthLayout` com recuo md.
  - Toque de 44 mantido no botão de ícone (web: área em volta no toque; celular: o `ActionIcon` fica com 44 e o `Button`
    ganha `hitSlop`).
- ef1489f: Quatro padrões do GitHub Primer. Carregando só depois de 1 s: `delay` (ms) no `SkeletonLoader` (padrão 1000), no `Skeleton` e no `Loader` (padrão 0); enquanto espera, guarda o lugar invisível e segue com `aria-busy`; os blocos do `loading` da `DataTable` também esperam 1 s; hook novo `useDelay`. DataTable (web): célula vazia em branco (sem "—"), começa ordenada pela primeira coluna `sortable` (crescente; `defaultSort={null}` começa sem ordem), `paginated` liga 20 por página (com `pageSizeOptions`, 20 se for uma delas), `density` ("condensed" | "normal" | "spacious", também na `Table`), `error` e `onRetry` mostram a falha no corpo. Falha numa parte da tela: `EmptyState variant="error"` com `onRetry` ("Tentar de novo") e mensagem nova `loadFailed` ("Esta parte não carregou"). `Anchor` sublinhado por padrão (`underline="always"`); o `Breadcrumbs` tira o sublinhado dos links do caminho. Badge e Indicator: contagem indisponível não aparece (nunca "0").

### Patch Changes

- Updated dependencies [cb7c374]
- Updated dependencies [ef1489f]
  - @countify-oficial/tokens@0.12.0
  - @countify-oficial/hooks@0.3.0
  - @countify-oficial/provider@0.15.0

## 0.20.2

### Patch Changes

- 01964cf: Tokens: no modo escuro, fundo #070B13, cartão, menu e folha no Marinho #111827, campo #1F283C, linha e contorno do campo #334155; no claro, linha #D0D5DD (o cartão e a tabela se perdiam no fundo). Borda grossa de 2px em telas de baixa densidade. Core: o Switch aceita o clique em cima da bolinha.
- Updated dependencies [01964cf]
  - @countify-oficial/tokens@0.11.0
  - @countify-oficial/provider@0.14.1

## 0.20.1

### Patch Changes

- e45b3e8: Tabs em chips: a fileira guarda folga para o contorno de foco, que saía cortado. Button cheio desabilitado: mantém o fundo e só o texto apaga, para o par [ Salvar | ⋯ ] ficar de uma cor só.

## 0.20.0

### Minor Changes

- f94f761: PageHeader.More: com `primary` (o Salvar), um botão dividido [ Salvar | ⋯ ] no canto direito, com divisória curta e o menu abrindo pela direita; sem `primary`, o ⋯ sozinho da altura dos botões. Os outros botões da página vão nele como Menu.Item. Mensagens novas `moreActions` ("Mais ações") e `pageActions` ("Ações da página"); ícone novo `dots`. Input, TextInput, Select, NumberInput, PillsInput e TagsInput: `variant="cell"`, o campo dentro da tabela como a célula de uma planilha (parado, só o texto; o contorno aparece ao passar o mouse na linha; no toque, sempre).
- f94f761: ImageInput: `compactSize` (o lado da miniatura do compact, em px; 72 fecha com o rótulo mais o campo, para a foto ficar ao lado de um campo). Group: o `grow` não estica mais o filho que tem `flex: none` (miniatura, ícone, avatar, badge).

### Patch Changes

- Updated dependencies [f94f761]
  - @countify-oficial/provider@0.14.0
  - @countify-oficial/tokens@0.10.0

## 0.19.0

### Minor Changes

- 9ef628f: Contorno dos campos mais discreto: papel de cor novo `fieldBorder` (a linha da tabela no escuro, a borda do cartão no claro) em TextInput e demais campos do Input, PillsInput, PinInput, quadrado vazio do ImageInput e ChoiceField do native. Ao passar o mouse, o campo volta ao `controlBorder`; foco, erro e a caixa de marcar não mudam.
- ee6784e: PageHeader: `leftSection` (antes do título, a 12 dele: a miniatura do item), na web e no celular; na web, a parte nova `lead` junta a miniatura e o título. ImageInput: `compact`, só a miniatura de 56 (ou `--image-input-compact-size`): sem foto, o clique escolhe o arquivo; com foto, abre a foto grande numa janela com Trocar e Remover; arrastar e colar valem igual; partes novas `thumb` e `viewer`. Mensagem nova no provider: `viewImage` ("Ver Foto do produto").

### Patch Changes

- Updated dependencies [9ef628f]
- Updated dependencies [ee6784e]
  - @countify-oficial/tokens@0.9.0
  - @countify-oficial/provider@0.13.0

## 0.18.0

### Minor Changes

- bbc5928: Revisão da 0.17:
  
  - **BREAKING (visual):** Tabs chips só vão de uma borda à outra da tela (abaixo de 600) com `bleed` no `Tabs.List`; antes valia sempre e vazava em cartões e quebrava o `grow`.
  - ImageInput: o foco não cai na página (Remover passa ao "+ Foto"; a primeira foto, ao Trocar; enviando, os botões ficam parados com `aria-disabled`, inclusive o "+ Foto"); `onReject(file)` para o que não é de `accept`; erro sem texto do app mostra e anuncia "Não foi possível enviar"; `error` em JSX não vira `data-error="[object Object]"`; `accept` padrão sem HEIC (o iPhone já envia JPEG); `status` com os nomes do Attachment (`done`; `idle` continua valendo); Styles API como no InputBase (**BREAKING:** `root` agora é a div de fora; o quadro com os botões é `group`; novas: `label`, `required`, `description`, `error`); Trocar e Remover com o nome do campo para o leitor de tela; arrastar usa o `useFileDrop` (passar por um filho não apaga o destaque; arquivo solto com o campo parado não abre no navegador).
  - reduceImage: WebP testado uma vez só; miniatura feita da imagem já reduzida, com suavização alta; canvas liberados depois do toBlob; `maxBytes` (padrão 40 MB); abre sem `imageOrientation` onde a opção dá erro.
  - Button e UnstyledButton: `aria-disabled="true"` tem a cara do desligado.
  - MasterDetail (`listHeader`) e Tree (`rightSection`): `false` e `""` não ligam o espaço deles.
  - Tree: em alto contraste (forced-colors), o nó escolhido ganha contorno.
  - PageHeader monta o título uma vez só; Attachment e ImageInput usam o `formatPercent` do provider.
- ca9cf02: TagsInput: `sortable` (arrastar com mouse ou dedo, ou Alt + seta na etiqueta, com aviso ao leitor de tela), `lockedValues` (sem × e fora do Backspace e do Limpar), `pillDescription` (texto menor na etiqueta, que entra no nome lido) e `editable` + `onRename` (duplo clique, Enter ou F2 renomeia; vazio ou repetido não entra). Etiquetas ordenáveis ou editáveis recebem foco; Delete tira a que está com foco. Pill ganha `description`.

### Patch Changes

- Updated dependencies [bbc5928]
- Updated dependencies [bbc5928]
- Updated dependencies [bbc5928]
  - @countify-oficial/hooks@0.2.0
  - @countify-oficial/provider@0.12.0

## 0.17.0

### Minor Changes

- 9a90545: Ajustes da tela de produto e componentes novos.
  
  - ImageInput (novo): uma foto, com escolher (câmera ou galeria no celular), arrastar e colar; Trocar, Remover, a barra de envio, o erro com "Tentar de novo" e só leitura. `reduceImage(file, { maxSide, thumbSide, quality })` reduz a foto e faz a miniatura no navegador (WebP ou JPEG), sem o EXIF.
  - MasterDetail: espaço entre o cabeçalho do item e o conteúdo; `listHeader` (busca e botão acima da lista; a partir de 600, os dois cartões começam na mesma altura); **BREAKING:** o título do item agora é h2 (era h1); quem procura o h1 do item (testes, CSS) precisa trocar.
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

### Patch Changes

- Updated dependencies [9a90545]
  - @countify-oficial/provider@0.11.0

## 0.16.0

### Minor Changes

- HelpTip: o ícone passa de "?" para "i" (informação), em todo lugar que o usa (Section, StatCard).
  
  PageHeader `help`: a explicação da página fica no "i" ao lado do título, e não num parágrafo embaixo dele.
  
  `help` nos campos (TextInput, Select, MultiSelect, PasswordInput, NumberInput, os de data e os outros que usam o InputWrapper), no Switch e no Checkbox: a explicação fica no "i" ao lado do rótulo, e não embaixo do campo. O clique no "i" não liga a chave nem marca a caixa. `helpLabel` dá o nome do "i" para o leitor de tela; o padrão é "Ajuda: <rótulo>".

## 0.15.2

### Patch Changes

- AppShell.Sidebar: o pé (`end`) recolhe junto com o menu; um NavLink nele (como o botão de modo claro e escuro) vira só o ícone, como os do menu.
  
  PinInput: o código que o celular ou o gerenciador de senhas preenche na primeira caixa (one-time-code) entra inteiro, não só o último algarismo.
  
  PinInput `fullWidth`: as caixas dividem a largura toda, alinhadas com o rótulo e a borda.
  
  PageTabs: o fundo do X sob o mouse vem do movimento do mouse sobre ele, não do `:hover`. Depois de juntar ou soltar uma aba, o Safari deixava o X aceso mesmo com o mouse longe. Sai o `data-just-dropped`, que este caso já cobre.
- Updated dependencies
  - @countify-oficial/tokens@0.8.2

## 0.15.1

### Patch Changes

- DataTable em lista: o "Ordenar por" usa o Select da Countify, não a lista do navegador.

## 0.15.0

### Minor Changes

- 0e2f354: Melhorias do protótipo de 04/12/2026:
  
  - Select, MultiSelect e Combobox: `description` embaixo de cada opção, e a busca procura nela.
  - Menu: `Menu.Sub` (submenu), `Menu.CheckboxItem` e `Menu.RadioGroup`/`Menu.RadioItem`, que não fecham o menu ao marcar; no celular o submenu abre dentro da folha com Voltar. O Tab fecha o menu; Esc no menu de contexto devolve o foco.
  - DataTable: linha que abre (`expandedRowContent`) e linhas por página (`pageSizeOptions`, "1–25 de 412"); a Table não deixa as regras de linha vazarem para tabela aninhada.
  - Calendar, DatePicker, DateInput e DateTimePicker: o título leva aos meses e aos anos (`defaultLevel`, `maxLevel`).
  - Tooltip: `shortcut` com as teclas em Kbd (⌘ ⇧ ⌥ no Mac).
  - Meter: barra em partes (`sections`, `axis`).
  - Novos: `Attachment` e `FileIcon`, `ChangeList`, e a conversa (`Bubble`, `Message`, `Trace`, `ChatComposer`, `MessageScroller`).
  - SkeletonLoader: formas de ficha (`form`) e de tabela (`table`).
  - Pill: nome comprido quebra a linha; PillsInput com o mesmo respiro nos quatro lados.
  - Provider: textos novos, `formatBytes` e `fileKind`.

### Patch Changes

- Updated dependencies [0e2f354]
  - @countify-oficial/provider@0.10.0

## 0.14.2

### Patch Changes

- 09999e5: Correções da revisão das telas lado a lado:
  
  - PageTabs: Alt + seta muda a aba de lugar sem perder o foco; a aba da frente mantém o traço dela mesmo marcada com `paired`.
  - SplitView: a altura das duas telas se ajusta quando o que está acima muda de tamanho (a barra de rolagem das abas, um aviso); os `onDragEnter`, `onDragOver` e `onDragLeave` de quem usa voltam a ser chamados; sem a regra global com `:has`, e o solto vale até a base da janela mesmo com pouco conteúdo.
  - Splitter: arrastar a alça não seleciona mais o texto dos painéis.
  - SearchInput: com várias buscas montadas, o atalho vai para a que está à vista e, com duas telas lado a lado, para a da tela em foco.
  - AppShell.Sidebar: a marca escrita direto no JSX não faz o menu desenhar duas vezes.
  - Pede React 19.2 ou mais novo (usa `useEffectEvent`).

## 0.14.1

### Patch Changes

- 99fbec3: SplitView: as metades do encaixe e da prévia têm embaixo o mesmo espaço que a área tem em cima.

## 0.14.0

### Minor Changes

- 6c95482: SplitView.Pane: `zoom`, o zoom só daquele painel (1 = 100%), como o zoom do navegador numa janela.
- PageTabs: `onJoin` e `onJoinPreview` — a aba solta no meio de outra une as duas (as pontas continuam reordenando). SplitView: `preview`, o que iria em cada metade antes de soltar.
- PageTabs: o nome da aba não fica selecionado com o botão direito nem ao arrastar.

## 0.13.5

### Patch Changes

- f4ae7b1: SplitView: arrastar a alça não seleciona o texto das telas.

## 0.13.4

### Patch Changes

- 999f0df: SplitView: a linha do meio só aparece com o mouse em cima, ao arrastar ou no foco do teclado; sai a borda de cima do painel em foco.

## 0.13.3

### Patch Changes

- 823b64b: SplitView: ocupa sempre a altura que sobra no pai; as metades do encaixe vão até a base da tela.

## 0.13.2

### Patch Changes

- 05c090a: SplitView: dividida, ocupa a altura que sobra no pai, e a alça pega de cima a baixo.

## 0.13.1

### Patch Changes

- 463e26b: SplitView: fresta entre cada tela e a alça.

## 0.13.0

### Minor Changes

- d2ba145: SplitView: uma tela, ou duas lado a lado, com a alça no meio; a aba do PageTabs (`value`) arrastada se encaixa numa metade, como no Windows. PageTab ganha `value` e `paired`.

## 0.12.0

### Minor Changes

- ddc43af: PageTabs com `onReorder`: a pessoa reordena as abas arrastando, ou com Alt + seta para o lado na aba.

## 0.11.0

### Minor Changes

- c78f726: Tree reordena: com `onMove`, o nó muda de lugar arrastando ou com Alt + setas (no fim da lista, passa para o pai vizinho); `canDrop` recusa destinos. `moveTreeNode` aplica o movimento nos dados. Novo IconPicker: escolhe um ícone da Countify ou do Tabler pelo nome, com busca. Select ganha `renderOption`.

### Patch Changes

- Updated dependencies [c78f726]
  - @countify-oficial/provider@0.9.0

## 0.10.1

### Patch Changes

- be101dd: AppShell.Sidebar: o menu lateral desliza ao recolher e abrir, com os ícones parados no mesmo lugar (x e altura) e os nomes surgindo e sumindo aos poucos; ao fechar, o menu de ícones só entra no fim. A marca sozinha recolhe e abre, sem o ícone ao lado. O menu só rola na vertical, e a barra de rolagem só aparece com ele parado e aberto. A faixa recolhida passou de 72 para 78, com o ícone no meio. Sem animação para quem pede menos movimento no sistema.
- Updated dependencies [be101dd]
  - @countify-oficial/tokens@0.8.1

## 0.10.0

### Minor Changes

- Girador (`Loader`) com o círculo do logo: anel grosso e um quarto de volta em outro tom dando a volta (no accent, as cores do logo; nas outras cores, anel translúcido e arco cheio). `loaderStroke` passa a ser fração do tamanho (0,22), não mais 2,5 px.

- b68e44b: Peças que o ERP tinha por conta própria: `AuthLayout`, `AppShell.User`, `AppShell.More`, `ActionList`, `QrCode` e `OneTimeCodeInput`. `Container size` (560, 720, 1120, 1320, token `contentWidth`) e `align`; `Paper padding`, `Text breakWords`, `Grid align`. `FormFooter` encosta nas abas do celular e, com as abas, reserva o espaço do foco. Botão link sem recuo; título com foco do programa sem anel; cabeçalho do Modal e do Drawer sem papel de banner; `Spotlight` por cima de outra janela; busca do `FilterBar` cresce. `tokens/base.css` opcional e `appShellDesktopMedia`.

### Patch Changes

- Updated dependencies [b68e44b]
  - @countify-oficial/tokens@0.8.0
  - @countify-oficial/provider@0.8.0

## 0.9.0

### Minor Changes

- 0852844: Adaptação a telas, toque e janela baixa. A densidade compacta só entra com mouse; no toque, os alvos têm 44. A moldura do computador (`AppShell`) começa em 600, e não em 768; celular deitado fica com as abas. Janela baixa: cabeçalho 48 e margem 16. Letras em rem. `Modal` e `Drawer` rolam só o meio e ganham `footer`; desviam do teclado virtual. `DataTable` ganha `narrowLayout="list"` e `hideWhenNarrow`; `SimpleGrid`, `minColWidth`. `HoverCard` abre no toque e o segundo toque edita a célula do `DataGrid`. `FloatingWindow` volta a se arrastar pelo título. Aviso com ação não some sozinho. Atalhos do período e "+N mais" não dependem mais da ordem dos estilos. Novos `breakpoints` (xs, md, xl) e `shortWindow`.
  
  Peças novas: `FilterBar` (busca e filtros), `FormFooter` (barra de salvar) e `MasterDetail` (lista e detalhe).
  
  Ao atualizar: confira as telas entre 600 e 767, e troque no app as media queries que repetem o corte da moldura (`max-width: 767px`).

### Patch Changes

- Updated dependencies [0852844]
  - @countify-oficial/tokens@0.7.0
  - @countify-oficial/provider@0.7.0

## 0.8.0

### Minor Changes

- 35c2b8d: AppShell.Sidebar (web): menu lateral de 264 a partir de 768, com a marca do programa em cima, o menu que rola e a pessoa embaixo. NavLink ganhou `size="sm"`, a linha compacta (web e celular). Token novo: `appShell.sidebarWidth`.
- fe48e8d: Moldura completa do computador. `AppShell.Sidebar` recolhe (`collapsed` e `onCollapsedChange`) e os `NavLink` viram ícones que abrem os filhos ao lado; `AppShell.Body` e `AppShell.Topbar`; `PageTabs` para as telas abertas (a aba e a seção atuais ficam à vista quando não cabem todas); `Spotlight.Trigger`, o botão de busca. `Icon name="star" variant="filled"` sai cheia (web e celular). `CountifyProvider density="normal"` desliga a densidade compacta; o padrão continua automático.
- 35c2b8d: DataTable: `total` em cada coluna desenha a linha de total no pé. PinInput: as caixas encolhem em espaço estreito. PillsInput, MultiSelect e TagsInput: `className` e `style` vão para o conjunto com o rótulo, como nos outros campos (a caixa fica em `classNames.root` e `styles.root`).
  - `PinInput`: a caixa em foco volta a ter o contorno azul na variante `outline`.
  - `Checkbox`: a caixa é desenhada pelo design system e fica igual em todo navegador (antes era a nativa).

### Patch Changes

- Updated dependencies [35c2b8d]
- Updated dependencies [fe48e8d]
  - @countify-oficial/tokens@0.6.0
  - @countify-oficial/provider@0.6.0

## 0.7.0

### Minor Changes

- 1aa5f0e: Announcement (web e celular): a novidade que fica na tela até a pessoa dispensar ("Nova versão do agente", "Agora dá para exportar em CSV"), para o rodapé do menu lateral ou o topo de uma tela. Cartão com o ícone no quadrado do tom (ThemeIcon), título, texto curto, uma ação opcional (Button ou Anchor) e o × "Dispensar". Funciona controlado (`opened`, `onDismiss`) ou não (`defaultOpened`); na web, `storageKey` lembra a dispensa no `localStorage`, e o foco vai para o próximo elemento focável ao dispensar. No provider, a mensagem `dismiss`.
- da0fa21: Button: variante `link` (aparência do Anchor, com a altura e o alvo de toque do botão) e `Button.Group` (botões encostados, horizontal ou vertical, com `role="group"` e nome obrigatório).
- 43178a7: SearchInput (web e celular): o campo de busca do mockup ("Busca no topo da lista"), com a lupa à esquerda, o × para limpar quando há texto e `onSearch` com `debounce` opcional. Na web, `type="search"` com `role="searchbox"`, Esc limpa e `shortcut` ("/" ou "mod+K") leva o foco ao campo, mostrado num Kbd enquanto vazio; no celular, sem atalho nem Esc. Mensagem nova no provider: `clearSearch` ("Limpar busca").

### Patch Changes

- Updated dependencies [1aa5f0e]
- Updated dependencies [e17705b]
- Updated dependencies [e38b598]
- Updated dependencies [43178a7]
  - @countify-oficial/provider@0.5.0

## 0.6.0

### Minor Changes

- 76c73f4: DataTable: tabela pronta com colunas declarativas, ordenação (pt-BR e números de verdade), seleção com a barra de ações, paginação no cliente ou no servidor (`manual`), carregando e vazio. Só no computador (no celular, lista). Mensagens novas no provider: `selectRow`, `selectPageRows`, `selectedCount`, `selectionActions` e `emptyTable`.
- d4cc0d0: DataGrid: grade de edição em massa, como uma planilha (só computador). Colunas de texto, número e moeda com formato pt-BR e validação; navegação por teclado (padrão ARIA grid, roving tabindex), edição na célula com Enter, F2 ou digitando; desfazer e refazer; copiar e colar blocos do Excel; só as linhas visíveis desenhadas (10.000 linhas). Mensagens novas no provider: `invalidNumber`, `cellsCopied`, `cellsPasted`, `cellsRejected`, `undone` e `redone`.
- 0dc2592: Menu de contexto: `<Menu trigger="context">` abre o mesmo Menu no ponto do clique direito dentro do `Menu.Target` (a área-alvo), ou no elemento focado com Shift+F10 e a tecla Menu, sem o menu do navegador. No celular, abre a mesma folha do Menu no toque longo.
- 12511a7: NotificationList (web e celular): a lista dos Avisos (mockups W-Avisos e M-Avisos), agrupada por dia ("hoje", "ontem", "12 de novembro"), cada aviso com ícone ou iniciais, título, loja e a hora em `<time>`; o escolhido fica em destaque (`selected`, `onSelect`), o não lido em negrito com um ponto, e há os estados vazio (EmptyState) e carregando (SkeletonLoader). Na web, uma parada no Tab e as setas andam entre os avisos. O NavLink do celular aceita `accessibilityLabel`. No provider, `groupByDay` e as mensagens `yesterday`, `unread` e `noNotifications`.
- 3a43a5b: StatCard (cartão de indicador: rótulo com o "?", número com prefixo e unidade, linha de apoio, variação com seta e lugar para um gráfico pequeno) e Meter (medidor de meta: rótulo e valor em destaque, a barra `role="meter"` com o traço do esperado, legendas dos dois lados e a linha de baixo; `size="lg"` para a barra de conversão), na web e no celular. A variação é lida com o sentido ("alta de 12%"): mensagens `increase`, `decrease` e `noChange` no provider. Progress: o traço da meta acompanha a altura da barra; no celular, `accessibilityValue` troca o valor lido.

### Patch Changes

- Updated dependencies [358a6db]
- Updated dependencies [76c73f4]
- Updated dependencies [d4cc0d0]
- Updated dependencies [12511a7]
- Updated dependencies [3a43a5b]
  - @countify-oficial/provider@0.4.0

## 0.5.9

### Patch Changes

- 7f1108b: SkeletonMask: título e span que contêm outros blocos (o cabeçalho do Accordion) ficam como recipientes, e cada elemento de dentro vira o próprio bloco: o ícone, a linha de cima e a de baixo.

## 0.5.8

### Patch Changes

- e6979cd: SkeletonMask: botão que contém outros blocos de conteúdo (o cabeçalho do Accordion, um cartão clicável) fica como cartão, e só os elementos de dentro viram barras. O botão comum continua um bloco só.

## 0.5.7

### Patch Changes

- 342a174: Select com busca: ao clicar ou entrar no campo, o texto do item escolhido fica selecionado e a primeira tecla o troca pela busca (antes somava ao texto e o filtro não achava nada).

## 0.5.6

### Patch Changes

- acf6460: Modal: só fecha pelo véu quando o clique começa e termina nele. Selecionar o texto de um campo arrastando até fora da janela não fecha mais.

## 0.5.5

### Patch Changes

- 97c49cd: Input: só um botão (ActionIcon) na seção da direita encosta na borda; o Loader e os ícones ficam no recuo normal, longe da margem.

## 0.5.4

### Patch Changes

- ab4057f: Accordion: o anel dos cartões ("separated" e "contained") é uma borda de verdade, como o do Paper, e o destaque do cabeçalho ao passar o mouse não o cobre mais; o destaque só arredonda nos cantos de fora do cartão (no meio da lista "contained" ele é reto, e aberto ele se emenda com o painel).

## 0.5.3

### Patch Changes

- Updated dependencies [fe5fdc5]
  - @countify-oficial/tokens@0.5.0
  - @countify-oficial/provider@0.3.1

## 0.5.2

### Patch Changes

- aec9368: Table: bordas separadas (border-spacing 0). Com o cabeçalho fixo, o conteúdo não aparece mais pelas linhas de borda ao rolar.

## 0.5.1

### Patch Changes

- 1998680: Table com stickyHeader: o cabeçalho inteiro gruda no topo ao rolar. Com duas linhas (grupos de colunas em cima), a de baixo não cobre mais a de cima.

## 0.5.0

### Minor Changes

- 70568ce: - Janela sobre janela (Modal e Drawer): o Tab anda na de cima (antes voltava sempre ao primeiro botão dela) e o Esc fecha só a de cima. Um Popover com `trapFocus` dentro de um Modal também volta a prender o Tab.
  - Select, Autocomplete, MultiSelect e TagsInput: sair do campo com Tab fecha a lista.
  - Mentions: Esc (ou sair do campo) dispensa a lista da menção; outra menção abre de novo.
  - NumberInput: ao sair do campo, o valor é arredondado a `decimalScale` (com 2 casas, "10,555" mostrava 10,56 e guardava 10.555).
  - TagsInput: Enter na sugestão marcada cria só ela, sem criar antes o texto digitado.
  - O `onFocus` do Autocomplete, o `onClick` do Select e do MultiSelect, os eventos de `inputProps` do MultiSelect e do TagsInput e o `aria-describedby` dos campos não são mais trocados pelos internos: somam-se a eles.
  - Icon: mil ícones iguais do Tabler esperam um só pedido, e um pedaço que não baixou é tentado de novo na próxima montagem.
  - `error={true}` no Checkbox e nos grupos (Checkbox, Radio, Switch e Chip) só marca o campo, sem um aviso vazio, como no TextInput.
  - `phoneMask`, `initials`, `selectAllState` e os ajudantes do Combobox e da árvore vêm do provider (os nomes exportados não mudam).

### Patch Changes

- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
  - @countify-oficial/hooks@0.1.1
  - @countify-oficial/provider@0.3.0

## 0.4.3

### Patch Changes

- NavLink como botão (component="button"): sem a borda, o fundo cinza e a letra pequena que o navegador põe nos botões; fica igual ao NavLink de link.

## 0.4.2

### Patch Changes

- Checkbox e Radio: a caixa fica no meio da primeira linha do rótulo. O campo usava a letra pequena dos controles do navegador para medir a linha e a caixa subia 4px.

## 0.4.1

### Patch Changes

- 15bf41d: SkeletonMask: a célula de tabela com um controle (campo, lista, botão) não pinta o próprio bloco; só o controle aparece, sem os cantos de um bloco quadrado atrás do campo.
- f4806b4: SkeletonMask: as caixas de marcar e as opções viram blocos (a opção redonda, sem o desenho do sistema, sem o visto nem o ponto), e os inputs invisíveis do SegmentedControl, do Chip e do Switch não aparecem mais no pulso. O SegmentedControl perde a moldura branca e cada segmento vira um bloco. O campo fica com a própria superfície, sem borda, com um bloco de uma linha onde o valor estaria (ícones, setas e o botão do calendário somem), e não engole mais o rótulo nem o botão ao lado. Botões, chips e segmentos ficam com o próprio canto; texto, ícones e células, com o 4 do Skeleton.
- 4d1dd97: SkeletonMask: título, parágrafo, rótulo, legenda e descrição viram uma barra da largura do texto (no lugar dele, também centralizado ou no fim), e não da linha toda; nada ao lado se move. O "?" do HelpTip vira o círculo do ícone, na linha do título. O Slider fica com o trilho e a bolinha, a barra de progresso e a figura (`role="img"`: o Avatar sem foto, uma prévia desenhada com caixas) viram um bloco só, e o Badge dot fica com o ponto redondo e a barra do texto. A célula com uma caixa de marcar mostra só a caixa. Bloco dentro de bloco pulsa junto com o de fora, e o desativado tem o mesmo tom dos outros.

## 0.4.0

### Minor Changes

- f465573: SkeletonMask (web): `<SkeletonMask visible>` mostra o conteúdo de verdade, no mesmo lugar e tamanho, como os blocos do Skeleton (texto, campos, botões, abas, etiquetas, ícones, imagens e células), com os cartões e fundos no lugar. Enquanto visível, o conteúdo fica `inert`, com `aria-busy` e o status "Carregando"; sem `visible`, é um invólucro sem caixa (`display: contents`).
- 6b9d730: Tabler Icons (MIT, `@tabler/icons` 3.52.0) in the design system. The new `@countify-oficial/icons-tabler` package ships
  all 5,491 outline and 1,054 filled SVGs unmodified, with the Tabler LICENSE and a manifest. `Icon` keeps the Countify
  set for its names and draws any other name from Tabler, with `variant="outline" | "filled"`. Tabler icons use
  `currentColor`, the icon-size tokens and the Countify stroke token (`iconGrid.stroke`). On the web each Tabler icon is
  loaded on demand, one module per icon. On React Native the icons are bundled and only read when used.

### Patch Changes

- d1aa444: Anchor com `component="button"` fica igual ao link: sai o fundo, a borda e o recuo de botão do navegador.
- 5d5b520: Menu comprido não passa mais da tela: a lista vai até a altura que cabe (o `size` do Floating UI) e rola por dentro; as setas trazem o item ativo para a vista. A lista do ComboboxPopover ganha o mesmo limite das listas de seleção (6 linhas) e também rola.
- 3588660: Notification: a ação (o Button subtle do "Desfazer") e o botão de fechar usam os tokens do outro modo, porque o fundo do aviso é invertido. No claro, o "Desfazer" fica no azul #8CBAF2 sobre o aviso escuro (7,2:1, antes 2,2:1); no escuro, no #225BA5 sobre o aviso claro (6,5:1, antes 1,9:1). No aviso vermelho (`color="down"`), a ação usa o texto do outro modo (6,3:1 e 7,7:1). Na web, `data-cf-color-scheme` com o modo inverso do provider; no celular, o contexto do tema com as cores do outro modo.
- 78154fc: Skeleton e SkeletonLoader: os blocos usam a cor do chip (`--cf-color-chip`, #E8EDF3 no claro) no lugar da divisória, que quase não aparecia sobre o cartão branco e sumia sobre o fundo (aprovado em 14/11/2026).
- Updated dependencies [c0873ed]
- Updated dependencies [6b9d730]
  - @countify-oficial/tokens@0.4.0
  - @countify-oficial/icons-tabler@0.1.0
  - @countify-oficial/provider@0.2.2

## 0.3.2

### Patch Changes

- e1e5c9c: Select e os outros campos com lista (Combobox.Target) alinham a lista à caixa do campo, com a largura dela, e não ao input de dentro: a lista abria mais estreita e recuada, e quebrava o texto das opções.

## 0.3.1

### Patch Changes

- 5191144: Menu, Popover, HelpTip e as listas de seleção abriam no canto da tela (0,0): a animação de abrir sobrescrevia o transform da posição. A posição agora vai em left/top. No NativeSelect (e em qualquer campo com seção da direita sem clique), a seta fica por cima do campo, que vai de borda a borda: clicar na seta ou na borda abre a lista.

## 0.3.0

### Minor Changes

- 5a0d5d0: Papel de cor `controlBorder` (contorno de controle): o texto 3 de cada modo, com 3:1 ou mais sobre os fundos, usado no contorno de campos, PinInput, PillsInput, seleção, caixa de marcar e opção. Na Table, `verticalSpacing` muda o espaço acima e abaixo das células (com 2, linhas mais baixas).

### Patch Changes

- Updated dependencies [5a0d5d0]
  - @countify-oficial/tokens@0.3.0
  - @countify-oficial/provider@0.2.1

## 0.2.1

### Patch Changes

- 0d58071: O anel de Paper, Card e Table.ScrollContainer passa a ser uma borda de verdade. Em sombra interna, o fundo de um filho (o cabeçalho fixo ou a linha destacada de uma tabela) cobria a linha do anel.

## 0.2.0

### Minor Changes

- dffe040: PageHeader (cabeçalho de página com o voltar e as ações), Section (título de seção com o "?" e o que vai à direita), HelpTip (o "?" de ajuda) e FilterChip (chip de filtro com seta), tirados da aplicação no countify-label. Tokens novos: screenHeaderHeight, pageTitleTracking, helpIconSize e filterChipChevronSize. Mensagem `help` no provider.

### Patch Changes

- eeae023: className e style soltos chegam nas partes de componentes compostos sem raiz (Tabs.List, Tabs.Tab, Tabs.Panel, Menu.Dropdown, Menu.Item, Popover.Dropdown, HoverCard.Dropdown, Combobox.Dropdown, Combobox.Option); antes eram ignorados em silêncio.
- Updated dependencies [dffe040]
  - @countify-oficial/tokens@0.2.0
  - @countify-oficial/provider@0.2.0
