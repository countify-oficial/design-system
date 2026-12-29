# @countify-oficial/native

## 0.35.0

### Minor Changes

- 8c5b4bd: Erro com cor e ícone próprios: o tom `down` tem fundo vermelho claro (`downTint`) no Alert, no Badge e no ThemeIcon, e o ícone `error`, um octógono, no Alert e no EmptyState de erro. Antes, o fundo era o cinza do chip e o ícone, o mesmo triângulo da atenção.
  
  Ao atualizar: quem monta um tema próprio precisa informar `downTint`.

### Patch Changes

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

## 0.33.0

### Patch Changes

- 36c8122: AppShell: no menu de baixo, em 360 de largura, "Produtos" aparece inteiro, e não "Produt…".

## 0.31.0

### Patch Changes

- Updated dependencies [29a4650]
  - @countify-oficial/provider@0.20.0

## 0.30.0

### Minor Changes

- 4349798: O app pode dizer que dia é hoje, por exemplo o do servidor, com `today="2026-12-24"` no `CountifyProvider`. Ele vale para os calendários, os campos de data, o `DateLanes` e os grupos "hoje" e "ontem" dos avisos (`NotificationList`), no lugar do relógio do aparelho. Quem não passar nada continua como antes. `currentDay(today)` devolve a data dele.

### Patch Changes

- Updated dependencies [4349798]
  - @countify-oficial/provider@0.19.0

## 0.29.0

### Patch Changes

- Updated dependencies [90fa216]
  - @countify-oficial/provider@0.18.0

## 0.28.0

### Patch Changes

- Updated dependencies [cbd0d1e]
  - @countify-oficial/tokens@0.16.0
  - @countify-oficial/hooks@0.5.0
  - @countify-oficial/provider@0.17.0

## 0.27.0

### Patch Changes

- Updated dependencies [99ef4fc]
  - @countify-oficial/tokens@0.15.0
  - @countify-oficial/provider@0.16.2

## 0.25.1

### Patch Changes

- Updated dependencies
  - @countify-oficial/hooks@0.4.0
  - @countify-oficial/provider@0.16.1

## 0.24.0

### Patch Changes

- e91987c: `Splash`: a abertura de um programa, com a marca no meio da tela desenhada pelo traço forma a forma (`pathLength={1}`, `data-step`) e preenchida; o grupo `data-spin` gira enquanto a carga continuar; `message` abaixo da marca; `delay` como o do `Loader`. Tokens novos: `duration.step` (80), `duration.trace` (440), `duration.spinSlow` (1200) e `easing.draw`. O `AppShell` entra suave (`duration.slow`).
  
  O `logo` do `AuthLayout` entra como bloco: sem a sobra de 4 px da linha de texto embaixo do desenho.
- Updated dependencies [e91987c]
- Updated dependencies [38e0623]
- Updated dependencies [58a5d48]
  - @countify-oficial/tokens@0.14.0
  - @countify-oficial/provider@0.16.0

## 0.23.0

### Minor Changes

- fb3651a: PinInput: `centered` põe as caixas no meio (telas de entrada), e elas continuam encolhendo no espaço estreito; `groupSize` põe um traço a cada N caixas (o código de 6 fica 123–456), fora do valor e do leitor de tela.

## 0.21.1

### Patch Changes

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

- Updated dependencies [01964cf]
  - @countify-oficial/tokens@0.11.0
  - @countify-oficial/provider@0.14.1

## 0.20.0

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

- bbc5928: Tree: `rightSection` em cada nó (texto vira Text). PageHeader: `order` (2: o título de 22, como na web).

### Patch Changes

- Updated dependencies [bbc5928]
- Updated dependencies [bbc5928]
- Updated dependencies [bbc5928]
  - @countify-oficial/hooks@0.2.0
  - @countify-oficial/provider@0.12.0

## 0.17.0

### Patch Changes

- Updated dependencies [9a90545]
  - @countify-oficial/provider@0.11.0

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

## 0.11.0

### Patch Changes

- Updated dependencies [c78f726]
  - @countify-oficial/provider@0.9.0

## 0.10.0

### Patch Changes

- Updated dependencies [b68e44b]
  - @countify-oficial/tokens@0.8.0
  - @countify-oficial/provider@0.8.0

## 0.9.0

### Patch Changes

- Updated dependencies [0852844]
  - @countify-oficial/tokens@0.7.0
  - @countify-oficial/provider@0.7.0

## 0.8.0

### Minor Changes

- 35c2b8d: AppShell.Sidebar (web): menu lateral de 264 a partir de 768, com a marca do programa em cima, o menu que rola e a pessoa embaixo. NavLink ganhou `size="sm"`, a linha compacta (web e celular). Token novo: `appShell.sidebarWidth`.
- fe48e8d: Moldura completa do computador. `AppShell.Sidebar` recolhe (`collapsed` e `onCollapsedChange`) e os `NavLink` viram ícones que abrem os filhos ao lado; `AppShell.Body` e `AppShell.Topbar`; `PageTabs` para as telas abertas; `Spotlight.Trigger`, o botão de busca. `Icon name="star" variant="filled"` sai cheia (web e celular). `CountifyProvider density="normal"` desliga a densidade compacta; o padrão continua automático.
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

## 0.5.3

### Patch Changes

- Updated dependencies [fe5fdc5]
  - @countify-oficial/tokens@0.5.0
  - @countify-oficial/provider@0.3.1

## 0.5.0

### Minor Changes

- 70568ce: NumberInput: ao sair do campo, o valor é arredondado a `decimalScale`, como o campo mostra. `error={true}` no Checkbox, nos grupos e nos campos de escolha só marca, sem texto vazio. `phoneMask`, `initials`, `selectAllState`, a conferência do JsonInput e as casas do passo do Slider vêm do provider (os nomes exportados não mudam).

### Patch Changes

- 70568ce: PinInput: a caixa é selecionada ao focar, e digitar numa caixa cheia troca o algarismo (antes o novo ia para a caixa seguinte).
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
  - @countify-oficial/hooks@0.1.1
  - @countify-oficial/provider@0.3.0

## 0.4.0

### Minor Changes

- 6b9d730: Tabler Icons (MIT, `@tabler/icons` 3.52.0) in the design system. The new `@countify-oficial/icons-tabler` package ships
  all 5,491 outline and 1,054 filled SVGs unmodified, with the Tabler LICENSE and a manifest. `Icon` keeps the Countify
  set for its names and draws any other name from Tabler, with `variant="outline" | "filled"`. Tabler icons use
  `currentColor`, the icon-size tokens and the Countify stroke token (`iconGrid.stroke`). On the web each Tabler icon is
  loaded on demand, one module per icon. On React Native the icons are bundled and only read when used.

### Patch Changes

- 3588660: Notification: a ação (o Button subtle do "Desfazer") e o botão de fechar usam os tokens do outro modo, porque o fundo do aviso é invertido. No claro, o "Desfazer" fica no azul #8CBAF2 sobre o aviso escuro (7,2:1, antes 2,2:1); no escuro, no #225BA5 sobre o aviso claro (6,5:1, antes 1,9:1). No aviso vermelho (`color="down"`), a ação usa o texto do outro modo (6,3:1 e 7,7:1). Na web, `data-cf-color-scheme` com o modo inverso do provider; no celular, o contexto do tema com as cores do outro modo.
- 78154fc: Skeleton e SkeletonLoader: os blocos usam a cor do chip (`--cf-color-chip`, #E8EDF3 no claro) no lugar da divisória, que quase não aparecia sobre o cartão branco e sumia sobre o fundo (aprovado em 14/11/2026).
- Updated dependencies [c0873ed]
- Updated dependencies [6b9d730]
  - @countify-oficial/tokens@0.4.0
  - @countify-oficial/icons-tabler@0.1.0
  - @countify-oficial/provider@0.2.2

## 0.3.0

### Minor Changes

- 5a0d5d0: Papel de cor `controlBorder` (contorno de controle): o texto 3 de cada modo, com 3:1 ou mais sobre os fundos, usado no contorno de campos, PinInput, PillsInput, seleção, caixa de marcar e opção. Na Table, `verticalSpacing` muda o espaço acima e abaixo das células (com 2, linhas mais baixas).

### Patch Changes

- Updated dependencies [5a0d5d0]
  - @countify-oficial/tokens@0.3.0
  - @countify-oficial/provider@0.2.1

## 0.2.0

### Minor Changes

- dffe040: PageHeader (cabeçalho de página com o voltar e as ações), Section (título de seção com o "?" e o que vai à direita), HelpTip (o "?" de ajuda) e FilterChip (chip de filtro com seta), tirados da aplicação no countify-label. Tokens novos: screenHeaderHeight, pageTitleTracking, helpIconSize e filterChipChevronSize. Mensagem `help` no provider.

### Patch Changes

- Updated dependencies [dffe040]
  - @countify-oficial/tokens@0.2.0
  - @countify-oficial/provider@0.2.0
