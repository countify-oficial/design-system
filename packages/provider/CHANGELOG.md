# @countify-oficial/provider

## 0.21.0

### Minor Changes

- 8c5b4bd: Select, MultiSelect e Autocomplete (web): `loading`, `loadError` e `onRetry`, para as opções que vêm do servidor. A lista mostra "Buscando…" ou "Não foi possível buscar" com "Tentar de novo", também pelo teclado. O leitor de tela é avisado quando a busca não acha nada.
  
  Ao atualizar: a mensagem "Nada encontrado" agora é uma opção desabilitada da lista; um teste que conta `role="option"` passa a contá-la.
- 8c5b4bd: DataTable (web): a barra de seleção tem "Desmarcar", que tira também as marcas das outras páginas. A troca de página é anunciada ao leitor de tela.
- 8c5b4bd: FilterSelect (web): filtro de uma escolha para a FilterBar. Com poucas opções abre um menu; com mais de 12, ou vindas do servidor, abre com busca. Na folha da tela estreita vira um campo com rótulo, sem repetir os filtros em `sheet`.

### Patch Changes

- b19aa6c: O contorno de seleção, foco e erro tem a mesma espessura nos quatro lados, em todo componente e também com zoom. No Safari, em telas em que a proporção dava número quebrado, um lado saía mais grosso que o outro.
- 88efae3: O pacote diz a licença que o repositório já tem: MIT.
- Updated dependencies [8c5b4bd]
- Updated dependencies [b19aa6c]
- Updated dependencies [8c5b4bd]
- Updated dependencies [88efae3]
  - @countify-oficial/tokens@0.17.0
  - @countify-oficial/hooks@0.6.0

## 0.20.0

### Minor Changes

- 29a4650: TimeInput: a hora errada (25:99) ou incompleta (14:3) continua escrita, com erro no campo, e o formulário não envia. Antes, ao sair do campo, voltava a última hora boa, ou nada, sem aviso.
  
  Mudança de comportamento para quem usa o `onChange`: ele passa a ser chamado a cada mudança, com o texto do campo, também errado ou incompleto. Guarde o texto como veio e confira com `parseTime` só ao salvar ou calcular: trocar o texto errado por `""` no `onChange` apaga o que a pessoa ainda digita, e a hora some sem aviso. `""` é só o campo apagado. O valor "9:30" aparece como 09:30. Na web, o campo usa `setCustomValidity`: o formulário com `noValidate` precisa conferir `validity.customError` antes de salvar.

## 0.19.0

### Minor Changes

- 4349798: O app pode dizer que dia é hoje, por exemplo o do servidor, com `today="2026-12-24"` no `CountifyProvider`. Ele vale para os calendários, os campos de data, o `DateLanes` e os grupos "hoje" e "ontem" dos avisos (`NotificationList`), no lugar do relógio do aparelho. Quem não passar nada continua como antes. `currentDay(today)` devolve a data dele.

## 0.18.0

### Minor Changes

- 90fa216: DateInput: a data digitada errada continua escrita, com erro no campo, e o formulário não envia. Antes, a data fora do limite, o dia que não existe e o ano com dois dígitos sumiam ao sair do campo, e o app recebia vazio.
  
  Mudança de comportamento para quem usa o `onChange`: a data fora do limite chega como foi escrita, e o texto incompleto ou o dia que não existe chega como data inválida (confira com `Number.isNaN(d.getTime())` antes de usar: `toISOString()` lança erro, e o JSON dela é `null`). `null` é só o campo apagado. Na web, o campo usa `setCustomValidity`: o formulário com `noValidate` precisa conferir `validity.customError` antes de salvar.
  
  DateLanes: a barra com data inválida não aparece, em vez de derrubar a tela.

## 0.17.0

### Minor Changes

- cbd0d1e: CountifyProvider: `referenceScreen`, a tela em que o app foi desenhado. Em qualquer monitor com mouse, tudo sai no mesmo tamanho proporcional dela; o zoom da pessoa continua por cima. Sem a prop, nada muda. `useScreenScale()` dá a escala a quem compara uma largura medida com um número.
  
  `onFontsReady(fn)` (hooks) avisa quando a letra do app está pronta, para quem mede texto medir de novo.

### Patch Changes

- Updated dependencies [cbd0d1e]
  - @countify-oficial/tokens@0.16.0
  - @countify-oficial/hooks@0.5.0

## 0.16.2

### Patch Changes

- Updated dependencies [99ef4fc]
  - @countify-oficial/tokens@0.15.0

## 0.16.1

### Patch Changes

- Updated dependencies
  - @countify-oficial/hooks@0.4.0

## 0.16.0

### Minor Changes

- 58a5d48: `DateLanes` (novo, web e React Native): raias com nome sobre os dias, com períodos em barras (light, outline ou dashed, cortadas nas bordas do que está à vista) e acontecimentos em pontos (os do mesmo dia juntos; o texto embaixo quando há folga, senão na dica do ponto), a linha "Hoje" e as setas que trocam o período; `formatPeriod` ("10 a 31 de dezembro"). Textos novos no provider: `previousPeriod`, `nextPeriod`, `fromDate` e `untilDate`.

### Patch Changes

- Updated dependencies [e91987c]
- Updated dependencies [38e0623]
  - @countify-oficial/tokens@0.14.0

## 0.15.1

### Patch Changes

- Updated dependencies [7ea6ceb]
  - @countify-oficial/tokens@0.13.0

## 0.15.0

### Minor Changes

- ef1489f: Quatro padrões do GitHub Primer. Carregando só depois de 1 s: `delay` (ms) no `SkeletonLoader` (padrão 1000), no `Skeleton` e no `Loader` (padrão 0); enquanto espera, guarda o lugar invisível e segue com `aria-busy`; os blocos do `loading` da `DataTable` também esperam 1 s; hook novo `useDelay`. DataTable (web): célula vazia em branco (sem "—"), começa ordenada pela primeira coluna `sortable` (crescente; `defaultSort={null}` começa sem ordem), `paginated` liga 20 por página (com `pageSizeOptions`, 20 se for uma delas), `density` ("condensed" | "normal" | "spacious", também na `Table`), `error` e `onRetry` mostram a falha no corpo. Falha numa parte da tela: `EmptyState variant="error"` com `onRetry` ("Tentar de novo") e mensagem nova `loadFailed` ("Esta parte não carregou"). `Anchor` sublinhado por padrão (`underline="always"`); o `Breadcrumbs` tira o sublinhado dos links do caminho. Badge e Indicator: contagem indisponível não aparece (nunca "0").

### Patch Changes

- Updated dependencies [cb7c374]
- Updated dependencies [ef1489f]
  - @countify-oficial/tokens@0.12.0
  - @countify-oficial/hooks@0.3.0

## 0.14.1

### Patch Changes

- Updated dependencies [01964cf]
  - @countify-oficial/tokens@0.11.0

## 0.14.0

### Minor Changes

- f94f761: PageHeader.More: com `primary` (o Salvar), um botão dividido [ Salvar | ⋯ ] no canto direito, com divisória curta e o menu abrindo pela direita; sem `primary`, o ⋯ sozinho da altura dos botões. Os outros botões da página vão nele como Menu.Item. Mensagens novas `moreActions` ("Mais ações") e `pageActions` ("Ações da página"); ícone novo `dots`. Input, TextInput, Select, NumberInput, PillsInput e TagsInput: `variant="cell"`, o campo dentro da tabela como a célula de uma planilha (parado, só o texto; o contorno aparece ao passar o mouse na linha; no toque, sempre).

### Patch Changes

- Updated dependencies [f94f761]
  - @countify-oficial/tokens@0.10.0

## 0.13.0

### Minor Changes

- ee6784e: PageHeader: `leftSection` (antes do título, a 12 dele: a miniatura do item), na web e no celular; na web, a parte nova `lead` junta a miniatura e o título. ImageInput: `compact`, só a miniatura de 56 (ou `--image-input-compact-size`): sem foto, o clique escolhe o arquivo; com foto, abre a foto grande numa janela com Trocar e Remover; arrastar e colar valem igual; partes novas `thumb` e `viewer`. Mensagem nova no provider: `viewImage` ("Ver Foto do produto").

### Patch Changes

- Updated dependencies [9ef628f]
  - @countify-oficial/tokens@0.9.0

## 0.12.0

### Minor Changes

- bbc5928: `formatPercent(valor, locale)` (0 a 100, preso nas pontas, sem casas) e as mensagens `replace` (o nome do Trocar do ImageInput) e `uploadFailed` (o erro de envio sem texto do app).
- bbc5928: Mensagens novas do TagsInput: `tag`, `tagMoved` e `renameTag`.

### Patch Changes

- Updated dependencies [bbc5928]
  - @countify-oficial/hooks@0.2.0

## 0.11.0

### Minor Changes

- 9a90545: `TreeNode.rightSection`, `matchesAccept` (antes só no dropzone) e as mensagens do ImageInput.

## 0.10.0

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

## 0.9.0

### Minor Changes

- c78f726: Tree reordena: com `onMove`, o nó muda de lugar arrastando ou com Alt + setas (no fim da lista, passa para o pai vizinho); `canDrop` recusa destinos. `moveTreeNode` aplica o movimento nos dados. Novo IconPicker: escolhe um ícone da Countify ou do Tabler pelo nome, com busca. Select ganha `renderOption`.

## 0.8.0

### Minor Changes

- b68e44b: Peças que o ERP tinha por conta própria: `AuthLayout`, `AppShell.User`, `AppShell.More`, `ActionList`, `QrCode` e `OneTimeCodeInput`. `Container size` (560, 720, 1120, 1320, token `contentWidth`) e `align`; `Paper padding`, `Text breakWords`, `Grid align`. `FormFooter` encosta nas abas do celular e, com as abas, reserva o espaço do foco. Botão link sem recuo; título com foco do programa sem anel; cabeçalho do Modal e do Drawer sem papel de banner; `Spotlight` por cima de outra janela; busca do `FilterBar` cresce. `tokens/base.css` opcional e `appShellDesktopMedia`.

### Patch Changes

- Updated dependencies [b68e44b]
  - @countify-oficial/tokens@0.8.0

## 0.7.0

### Minor Changes

- 0852844: Adaptação a telas, toque e janela baixa. A densidade compacta só entra com mouse; no toque, os alvos têm 44. A moldura do computador (`AppShell`) começa em 600, e não em 768; celular deitado fica com as abas. Janela baixa: cabeçalho 48 e margem 16. Letras em rem. `Modal` e `Drawer` rolam só o meio e ganham `footer`; desviam do teclado virtual. `DataTable` ganha `narrowLayout="list"` e `hideWhenNarrow`; `SimpleGrid`, `minColWidth`. `HoverCard` abre no toque e o segundo toque edita a célula do `DataGrid`. `FloatingWindow` volta a se arrastar pelo título. Aviso com ação não some sozinho. Atalhos do período e "+N mais" não dependem mais da ordem dos estilos. Novos `breakpoints` (xs, md, xl) e `shortWindow`.
  
  Peças novas: `FilterBar` (busca e filtros), `FormFooter` (barra de salvar) e `MasterDetail` (lista e detalhe).
  
  Ao atualizar: confira as telas entre 600 e 767, e troque no app as media queries que repetem o corte da moldura (`max-width: 767px`).

### Patch Changes

- Updated dependencies [0852844]
  - @countify-oficial/tokens@0.7.0

## 0.6.0

### Minor Changes

- fe48e8d: Moldura completa do computador. `AppShell.Sidebar` recolhe (`collapsed` e `onCollapsedChange`) e os `NavLink` viram ícones que abrem os filhos ao lado; `AppShell.Body` e `AppShell.Topbar`; `PageTabs` para as telas abertas; `Spotlight.Trigger`, o botão de busca. `Icon name="star" variant="filled"` sai cheia (web e celular). `CountifyProvider density="normal"` desliga a densidade compacta; o padrão continua automático.

### Patch Changes

- Updated dependencies [35c2b8d]
- Updated dependencies [fe48e8d]
  - @countify-oficial/tokens@0.6.0

## 0.5.0

### Minor Changes

- 1aa5f0e: Announcement (web e celular): a novidade que fica na tela até a pessoa dispensar ("Nova versão do agente", "Agora dá para exportar em CSV"), para o rodapé do menu lateral ou o topo de uma tela. Cartão com o ícone no quadrado do tom (ThemeIcon), título, texto curto, uma ação opcional (Button ou Anchor) e o × "Dispensar". Funciona controlado (`opened`, `onDismiss`) ou não (`defaultOpened`); na web, `storageKey` lembra a dispensa no `localStorage`, e o foco vai para o próximo elemento focável ao dispensar. No provider, a mensagem `dismiss`.
- e17705b: Charts: SankeyChart, fluxos entre etapas com a espessura proporcional ao valor (visitantes → entraram → compraram; estoque recebido → exposto → vendido ou perdido), na web e no React Native. Colunas pela profundidade do grafo; ciclo, id repetido ou desconhecido dão erro. Tabela de dados com origem, destino e valor; dica no fluxo mais perto do mouse, do dedo ou das setas. Mensagens novas no provider: `flowSource`, `flowTarget`, `flowValue` e `chartFlow`.
- e38b598: EventCalendar (web e celular): o calendário de eventos do mês. Na web, a grade do Calendar com os eventos de cada dia em chips (Badge com o tom do evento), "+N mais" que abre a lista do dia num Popover, hoje marcado, `role="grid"` com setas, e `onEventClick` e `onDayClick`; no celular, o mês com pontos nos dias que têm evento e a lista do dia escolhido embaixo. Mensagens novas no provider: `eventCount`, `moreEvents` e `noEvents`.
- 43178a7: SearchInput (web e celular): o campo de busca do mockup ("Busca no topo da lista"), com a lupa à esquerda, o × para limpar quando há texto e `onSearch` com `debounce` opcional. Na web, `type="search"` com `role="searchbox"`, Esc limpa e `shortcut` ("/" ou "mod+K") leva o foco ao campo, mostrado num Kbd enquanto vazio; no celular, sem atalho nem Esc. Mensagem nova no provider: `clearSearch` ("Limpar busca").

## 0.4.0

### Minor Changes

- 76c73f4: DataTable: tabela pronta com colunas declarativas, ordenação (pt-BR e números de verdade), seleção com a barra de ações, paginação no cliente ou no servidor (`manual`), carregando e vazio. Só no computador (no celular, lista). Mensagens novas no provider: `selectRow`, `selectPageRows`, `selectedCount`, `selectionActions` e `emptyTable`.
- d4cc0d0: DataGrid: grade de edição em massa, como uma planilha (só computador). Colunas de texto, número e moeda com formato pt-BR e validação; navegação por teclado (padrão ARIA grid, roving tabindex), edição na célula com Enter, F2 ou digitando; desfazer e refazer; copiar e colar blocos do Excel; só as linhas visíveis desenhadas (10.000 linhas). Mensagens novas no provider: `invalidNumber`, `cellsCopied`, `cellsPasted`, `cellsRejected`, `undone` e `redone`.
- 12511a7: NotificationList (web e celular): a lista dos Avisos (mockups W-Avisos e M-Avisos), agrupada por dia ("hoje", "ontem", "12 de novembro"), cada aviso com ícone ou iniciais, título, loja e a hora em `<time>`; o escolhido fica em destaque (`selected`, `onSelect`), o não lido em negrito com um ponto, e há os estados vazio (EmptyState) e carregando (SkeletonLoader). Na web, uma parada no Tab e as setas andam entre os avisos. O NavLink do celular aceita `accessibilityLabel`. No provider, `groupByDay` e as mensagens `yesterday`, `unread` e `noNotifications`.
- 3a43a5b: StatCard (cartão de indicador: rótulo com o "?", número com prefixo e unidade, linha de apoio, variação com seta e lugar para um gráfico pequeno) e Meter (medidor de meta: rótulo e valor em destaque, a barra `role="meter"` com o traço do esperado, legendas dos dois lados e a linha de baixo; `size="lg"` para a barra de conversão), na web e no celular. A variação é lida com o sentido ("alta de 12%"): mensagens `increase`, `decrease` e `noChange` no provider. Progress: o traço da meta acompanha a altura da barra; no celular, `accessibilityValue` troca o valor lido.

### Patch Changes

- 358a6db: Charts: `BarChart` aceita várias séries (`series`), lado a lado ou empilhadas (`stacked`), nas cores das séries; o novo `ComboChart` junta barras e linhas (a meta tracejada, a conversão no eixo da direita com `rightMax` e `formatRight`); linha, área, barras e combinado mostram a dica ao passar o mouse, no foco (setas, Home, End, Esc) e no toque. Com `values`, o `BarChart` desenha igual. Provider: o texto `chartPoint` ("Ponto do gráfico"), o nome do controle da dica.

## 0.3.1

### Patch Changes

- Updated dependencies [fe5fdc5]
  - @countify-oficial/tokens@0.5.0

## 0.3.0

### Minor Changes

- 70568ce: Ajudantes que a web e o celular repetiam passam a vir daqui: `hasContent` (rótulo, descrição ou erro com o que desenhar; `true` só marca), `limitNumber` (min, max e arredondamento a `decimalScale` como o campo mostra), `phoneMask`, `initials`, `isValidJson`, `decimalPlaces` e `selectAllState`. `formatNumber` e `numberSeparators` reaproveitam um `Intl.NumberFormat` por idioma e opções (3000 números formatavam em 80 ms; agora em cerca de 1 ms). O build do React Native deixa o `react-native` de fora do pacote mesmo sem estar nas `peerDependencies`.

### Patch Changes

- 70568ce: React Native sai das `peerDependencies` (opcional só em `peerDependenciesMeta`): vindo do GitHub Packages, o npm o tratava como obrigatório e instalava o React Native num app de Electron.
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
  - @countify-oficial/hooks@0.1.1

## 0.2.2

### Patch Changes

- Updated dependencies [c0873ed]
  - @countify-oficial/tokens@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [5a0d5d0]
  - @countify-oficial/tokens@0.3.0

## 0.2.0

### Minor Changes

- dffe040: PageHeader (cabeçalho de página com o voltar e as ações), Section (título de seção com o "?" e o que vai à direita), HelpTip (o "?" de ajuda) e FilterChip (chip de filtro com seta), tirados da aplicação no countify-label. Tokens novos: screenHeaderHeight, pageTitleTracking, helpIconSize e filterChipChevronSize. Mensagem `help` no provider.

### Patch Changes

- Updated dependencies [dffe040]
  - @countify-oficial/tokens@0.2.0
