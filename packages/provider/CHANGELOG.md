# @countify-oficial/provider

## 0.11.0

### Minor Changes

- 9a90545: Ajustes da tela de produto e componentes novos.
  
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
