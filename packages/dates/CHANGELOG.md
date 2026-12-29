# @countify-oficial/dates

## 0.35.0

### Patch Changes

- 88efae3: O pacote diz a licença que o repositório já tem: MIT.
- Updated dependencies [8c5b4bd]
- Updated dependencies [8c5b4bd]
- Updated dependencies [7f32db1]
- Updated dependencies [b19aa6c]
- Updated dependencies [8c5b4bd]
- Updated dependencies [8c5b4bd]
- Updated dependencies [8c5b4bd]
- Updated dependencies [88efae3]
- Updated dependencies [8c5b4bd]
  - @countify-oficial/provider@0.21.0
  - @countify-oficial/core@0.35.0
  - @countify-oficial/tokens@0.17.0
  - @countify-oficial/hooks@0.6.0

## 0.34.0

### Patch Changes

- 8e12844: DateInput (web) com `readOnly` mostra a data sem o calendário e sem apagar o texto; o campo continua recebendo o foco. Para quem só pode ver, use `readOnly`, e não `disabled`.
- Updated dependencies [ea942be]
- Updated dependencies [a838e7b]
- Updated dependencies [ca0b5c8]
- Updated dependencies [f45e1ac]
- Updated dependencies [195450c]
  - @countify-oficial/core@0.34.0

## 0.33.0

### Patch Changes

- Updated dependencies [003ca76]
- Updated dependencies [36c8122]
  - @countify-oficial/core@0.33.0

## 0.32.0

### Patch Changes

- Updated dependencies [44a22db]
- Updated dependencies [ed82623]
- Updated dependencies [298ce77]
  - @countify-oficial/core@0.32.0

## 0.31.0

### Minor Changes

- 29a4650: TimeInput: a hora errada (25:99) ou incompleta (14:3) continua escrita, com erro no campo, e o formulário não envia. Antes, ao sair do campo, voltava a última hora boa, ou nada, sem aviso.
  
  Mudança de comportamento para quem usa o `onChange`: ele passa a ser chamado a cada mudança, com o texto do campo, também errado ou incompleto. Guarde o texto como veio e confira com `parseTime` só ao salvar ou calcular: trocar o texto errado por `""` no `onChange` apaga o que a pessoa ainda digita, e a hora some sem aviso. `""` é só o campo apagado. O valor "9:30" aparece como 09:30. Na web, o campo usa `setCustomValidity`: o formulário com `noValidate` precisa conferir `validity.customError` antes de salvar.

### Patch Changes

- Updated dependencies [29a4650]
- Updated dependencies [e637ff2]
- Updated dependencies [55ddf78]
  - @countify-oficial/provider@0.20.0
  - @countify-oficial/core@0.31.0

## 0.30.0

### Minor Changes

- 4349798: O app pode dizer que dia é hoje, por exemplo o do servidor, com `today="2026-12-24"` no `CountifyProvider`. Ele vale para os calendários, os campos de data, o `DateLanes` e os grupos "hoje" e "ontem" dos avisos (`NotificationList`), no lugar do relógio do aparelho. Quem não passar nada continua como antes. `currentDay(today)` devolve a data dele.

### Patch Changes

- Updated dependencies [4349798]
- Updated dependencies [2c96110]
  - @countify-oficial/provider@0.19.0
  - @countify-oficial/core@0.30.0

## 0.29.0

### Minor Changes

- 90fa216: DateInput: a data digitada errada continua escrita, com erro no campo, e o formulário não envia. Antes, a data fora do limite, o dia que não existe e o ano com dois dígitos sumiam ao sair do campo, e o app recebia vazio.
  
  Mudança de comportamento para quem usa o `onChange`: a data fora do limite chega como foi escrita, e o texto incompleto ou o dia que não existe chega como data inválida (confira com `Number.isNaN(d.getTime())` antes de usar: `toISOString()` lança erro, e o JSON dela é `null`). `null` é só o campo apagado. Na web, o campo usa `setCustomValidity`: o formulário com `noValidate` precisa conferir `validity.customError` antes de salvar.
  
  DateLanes: a barra com data inválida não aparece, em vez de derrubar a tela.

### Patch Changes

- Updated dependencies [90fa216]
  - @countify-oficial/provider@0.18.0
  - @countify-oficial/core@0.29.0

## 0.28.0

### Patch Changes

- Updated dependencies [f527bff]
- Updated dependencies [25ad565]
- Updated dependencies [cbd0d1e]
  - @countify-oficial/core@0.28.0
  - @countify-oficial/tokens@0.16.0
  - @countify-oficial/hooks@0.5.0
  - @countify-oficial/provider@0.17.0

## 0.27.0

### Patch Changes

- Updated dependencies [87af180]
- Updated dependencies [99ef4fc]
- Updated dependencies [7700828]
  - @countify-oficial/core@0.27.0
  - @countify-oficial/tokens@0.15.0
  - @countify-oficial/provider@0.16.2

## 0.26.0

### Patch Changes

- Updated dependencies [b1b830b]
- Updated dependencies [3741b52]
- Updated dependencies [8d14f40]
- Updated dependencies [3fe4617]
- Updated dependencies [f80618b]
- Updated dependencies [ca18f08]
- Updated dependencies [420038d]
- Updated dependencies [f80618b]
- Updated dependencies [f80618b]
- Updated dependencies [3dc23b6]
- Updated dependencies [3fb08ab]
  - @countify-oficial/core@0.26.0

## 0.25.1

### Patch Changes

- Updated dependencies
  - @countify-oficial/hooks@0.4.0
  - @countify-oficial/core@0.25.1
  - @countify-oficial/provider@0.16.1

## 0.25.0

### Patch Changes

- Updated dependencies [39dd915]
- Updated dependencies [bbd69e5]
- Updated dependencies [02669c1]
  - @countify-oficial/core@0.25.0

## 0.24.0

### Minor Changes

- 58a5d48: `DateLanes` (novo, web e React Native): raias com nome sobre os dias, com períodos em barras (light, outline ou dashed, cortadas nas bordas do que está à vista) e acontecimentos em pontos (os do mesmo dia juntos; o texto embaixo quando há folga, senão na dica do ponto), a linha "Hoje" e as setas que trocam o período; `formatPeriod` ("10 a 31 de dezembro"). Textos novos no provider: `previousPeriod`, `nextPeriod`, `fromDate` e `untilDate`.

### Patch Changes

- 38e0623: Linha aberta de tabela (revisão de design da tela Preço): `Section size="subsection"` com o título no peso do texto (token `headings.subsection`, 17 e 15 no notebook) e mais perto do conteúdo; o detalhe da DataTable é um grupo com o nome da seta para o leitor de tela; a linha aberta não acende mais o contorno dos campos `cell` das tabelas de dentro; o botão do calendário do DateInput diz de que campo é ("Escolher data: Início").
- Updated dependencies [e91987c]
- Updated dependencies [38e0623]
- Updated dependencies [58a5d48]
  - @countify-oficial/tokens@0.14.0
  - @countify-oficial/core@0.24.0
  - @countify-oficial/provider@0.16.0

## 0.23.1

### Patch Changes

- d2c24f0: Campo como célula de tabela (`variant="cell"`): na coluna `numeric` o valor fica à direita, debaixo do título; o botão do canto (o calendário da data) aparece só na linha sob o mouse ou no campo com foco, e some no campo desabilitado ou só de leitura. DateInput pede a largura de uma data (11ch), não a de 20 letras: a coluna da data fica estreita e, no formulário, o campo continua ocupando a linha.
- Updated dependencies [d2c24f0]
  - @countify-oficial/core@0.23.1

## 0.23.0

### Patch Changes

- Updated dependencies [fb3651a]
  - @countify-oficial/core@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies [f5a8016]
  - @countify-oficial/core@0.22.0

## 0.21.1

### Patch Changes

- Updated dependencies [7ea6ceb]
  - @countify-oficial/tokens@0.13.0
  - @countify-oficial/core@0.21.1
  - @countify-oficial/provider@0.15.1

## 0.21.0

### Patch Changes

- Updated dependencies [cb7c374]
- Updated dependencies [ef1489f]
  - @countify-oficial/tokens@0.12.0
  - @countify-oficial/core@0.21.0
  - @countify-oficial/hooks@0.3.0
  - @countify-oficial/provider@0.15.0

## 0.20.2

### Patch Changes

- Updated dependencies [01964cf]
  - @countify-oficial/tokens@0.11.0
  - @countify-oficial/core@0.20.2
  - @countify-oficial/provider@0.14.1

## 0.20.0

### Patch Changes

- Updated dependencies [f94f761]
- Updated dependencies [f94f761]
  - @countify-oficial/core@0.20.0
  - @countify-oficial/provider@0.14.0
  - @countify-oficial/tokens@0.10.0

## 0.19.0

### Patch Changes

- Updated dependencies [9ef628f]
- Updated dependencies [ee6784e]
  - @countify-oficial/tokens@0.9.0
  - @countify-oficial/core@0.19.0
  - @countify-oficial/provider@0.13.0

## 0.18.0

### Patch Changes

- Updated dependencies [bbc5928]
- Updated dependencies [bbc5928]
- Updated dependencies [bbc5928]
- Updated dependencies [bbc5928]
- Updated dependencies [ca9cf02]
  - @countify-oficial/core@0.18.0
  - @countify-oficial/hooks@0.2.0
  - @countify-oficial/provider@0.12.0

## 0.17.0

### Patch Changes

- Updated dependencies [9a90545]
  - @countify-oficial/core@0.17.0
  - @countify-oficial/provider@0.11.0

## 0.16.0

### Patch Changes

- Updated dependencies
  - @countify-oficial/core@0.16.0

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
  - @countify-oficial/core@0.15.0
  - @countify-oficial/provider@0.10.0

## 0.14.0

### Patch Changes

- Updated dependencies [6c95482]
  - @countify-oficial/core@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [d2ba145]
  - @countify-oficial/core@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [ddc43af]
  - @countify-oficial/core@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [c78f726]
  - @countify-oficial/core@0.11.0
  - @countify-oficial/provider@0.9.0

## 0.10.0

### Patch Changes

- Updated dependencies [b68e44b]
  - @countify-oficial/core@0.10.0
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
  - @countify-oficial/core@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [35c2b8d]
- Updated dependencies [fe48e8d]
- Updated dependencies [35c2b8d]
  - @countify-oficial/tokens@0.6.0
  - @countify-oficial/core@0.8.0
  - @countify-oficial/provider@0.6.0

## 0.7.0

### Minor Changes

- e38b598: EventCalendar (web e celular): o calendário de eventos do mês. Na web, a grade do Calendar com os eventos de cada dia em chips (Badge com o tom do evento), "+N mais" que abre a lista do dia num Popover, hoje marcado, `role="grid"` com setas, e `onEventClick` e `onDayClick`; no celular, o mês com pontos nos dias que têm evento e a lista do dia escolhido embaixo. Mensagens novas no provider: `eventCount`, `moreEvents` e `noEvents`.

### Patch Changes

- Updated dependencies [1aa5f0e]
- Updated dependencies [da0fa21]
- Updated dependencies [e17705b]
- Updated dependencies [e38b598]
- Updated dependencies [43178a7]
  - @countify-oficial/provider@0.5.0
  - @countify-oficial/core@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [358a6db]
- Updated dependencies [76c73f4]
- Updated dependencies [d4cc0d0]
- Updated dependencies [0dc2592]
- Updated dependencies [12511a7]
- Updated dependencies [3a43a5b]
  - @countify-oficial/provider@0.4.0
  - @countify-oficial/core@0.6.0

## 0.5.3

### Patch Changes

- Updated dependencies [fe5fdc5]
  - @countify-oficial/tokens@0.5.0
  - @countify-oficial/core@0.5.3
  - @countify-oficial/provider@0.3.1

## 0.5.0

### Patch Changes

- 70568ce: Seletores de data do celular: rótulo, descrição e erro usam o `hasContent` do provider; `error={true}` só marca, sem texto vazio.
- 70568ce: DatePicker sem valor abre no mês de hoje mesmo com um `maxDate` no futuro (antes abria no mês do `maxDate`); o DateTimePicker, com um `maxDate` que já passou, abre no mês dele, como o Calendar. O DateInput da web passa `month`, `defaultMonth` e `onMonthChange` ao calendário, como o do celular. No DateTimePicker, um horário pela metade ("14:3") deixa o "Aplicar" apagado, em vez de aplicar a hora anterior. O estado dos campos de data fica num só lugar para a web e o celular. React Native, `react-native-svg` e `@countify-oficial/native` saem das `peerDependencies` (ficam opcionais só em `peerDependenciesMeta`): um app de Electron não instala mais o React Native.
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
- Updated dependencies [70568ce]
  - @countify-oficial/core@0.5.0
  - @countify-oficial/hooks@0.1.1
  - @countify-oficial/provider@0.3.0

## 0.1.3

### Patch Changes

- Updated dependencies [d1aa444]
- Updated dependencies [5d5b520]
- Updated dependencies [3588660]
- Updated dependencies [c0873ed]
- Updated dependencies [78154fc]
- Updated dependencies [f465573]
- Updated dependencies [6b9d730]
  - @countify-oficial/core@0.4.0
  - @countify-oficial/native@0.4.0
  - @countify-oficial/tokens@0.4.0
  - @countify-oficial/provider@0.2.2

## 0.1.2

### Patch Changes

- Updated dependencies [5a0d5d0]
  - @countify-oficial/tokens@0.3.0
  - @countify-oficial/core@0.3.0
  - @countify-oficial/native@0.3.0
  - @countify-oficial/provider@0.2.1

## 0.1.1

### Patch Changes

- Updated dependencies [dffe040]
- Updated dependencies [eeae023]
  - @countify-oficial/tokens@0.2.0
  - @countify-oficial/provider@0.2.0
  - @countify-oficial/core@0.2.0
  - @countify-oficial/native@0.2.0
