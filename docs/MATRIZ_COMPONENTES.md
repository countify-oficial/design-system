# Matriz de componentes

Componente × plataforma. **ok**: igual nas três. **adaptado**: mesma API, comportamento próprio da plataforma
(motivo na coluna). **N/A**: não existe naquela plataforma (motivo na coluna).

## Tema e hooks

| Item | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| CountifyProvider | ok | ok | adaptado | na web grava `data-cf-color-scheme` no `<html>`; no celular lê o modo do aparelho |
| useControllableState, useDisclosure, useDebounce, useId | ok | ok | ok | |
| useMediaQuery | ok | ok | adaptado | no celular só `min-width`, `max-width` e `prefers-color-scheme`, contra a tela atual |
| useClipboard | ok | ok | adaptado | no celular usa o `expo-clipboard`; na web pede página segura (https ou localhost) |
| useReducedMotion | ok | ok | adaptado | na web, `prefers-reduced-motion`; no celular, o ajuste do aparelho (`AccessibilityInfo`) |

## Componentes

### Primitivos

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Box | ok | ok | adaptado | no celular é uma `View` |
| UnstyledButton | ok | ok | adaptado | no celular é um `Pressable`, com alvo de toque mínimo de 44 |
| Text | ok | ok | adaptado | no celular, `truncate` e `lineClamp` viram `numberOfLines`; a cor padrão é `text` (o React Native não herda a cor da tela); `breakWords` só na web |
| Transition | ok | ok | adaptado | na web, `children` é uma função que recebe o estilo; no celular, os filhos vão numa `Animated.View` |
| Portal | ok | ok | N/A | o React Native não tem portal; o que fica por cima de tudo usa o `Modal` nativo |
| FocusTrap | ok | ok | N/A | no celular não há Tab; o `Modal` nativo já prende o leitor de tela |
| VisuallyHidden | ok | ok | N/A | no celular, o texto só para o leitor de tela vai em `accessibilityLabel` |

### Layout

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Stack | ok | ok | adaptado | no celular é uma `View` em coluna |
| Group | ok | ok | adaptado | com `grow`, no celular cada item vai numa `View` que cresce (o React Native não estiliza os filhos pelo pai) |
| Flex | ok | ok | adaptado | no celular a direção padrão também é linha, como na web |
| Center | ok | ok | adaptado | no celular, `inline` encolhe ao conteúdo (`alignSelf`), porque não existe texto em linha com `View` |
| Space | ok | ok | ok | |
| AspectRatio | ok | ok | adaptado | na web, imagem, vídeo e iframe dentro preenchem a caixa; no celular, a `Image` precisa de largura e altura 100% |
| SimpleGrid | ok | ok | adaptado | no celular, colunas pela largura da tela; células em porcentagem (o React Native não tem grid) |
| Grid | ok | ok | adaptado | igual ao SimpleGrid; o `Grid.Col` lê colunas e espaço do `Grid`; `align` só na web |
| Container | ok | ok | adaptado | no celular, a margem segue a largura da tela (32 em tablet a partir de 768); `size` e `align` só na web (no celular, a tela já é estreita) |
| AuthLayout | ok | ok | N/A | no app do celular, a entrada é uma tela da navegação, sem cartão |
| PageHeader | ok | ok | adaptado | no celular é sempre a linha de 60 com a seta redonda; `backLabel` é só o nome para o leitor de tela e não há `backHref` (o caminho é do navegador de telas). `leftSection` (a miniatura antes do título) nas três. Web: `PageHeader.More`, o ⋯ com os outros botões (Menu.Item), da altura deles |
| Section | ok | ok | adaptado | no celular o título é `header` (não há região nomeada) e `order` não muda nada; o `aside` em texto sai em 13 na cor de texto 2 |
| FilterChip | ok | ok | adaptado | no celular `onPress`, borda no lugar do anel e `selected` no estado de acessibilidade quando há filtro aplicado |
| AppShell | ok | ok | adaptado | a moldura da identidade: abas embaixo abaixo de 600 (na web; no app, 768); cabeçalho de 64 com o menu só com ícones até 1279 e com os nomes a partir de 1280, ou, só na web, o menu lateral (`Sidebar`, que recolhe para os ícones, com a pessoa embaixo em `User`) com `Body` e `Topbar` ao lado; `More` é a última aba, que abre o resto do menu numa gaveta. No celular, as margens do sistema vêm de `safeAreaInsets` (do react-native-safe-area-context, que o app já usa) |
| MasterDetail | ok | ok | N/A | no app do celular, a lista e o detalhe são telas da navegação. `variant="panel"`: num cartão só, até a base da janela, cada lado com a rolagem dele, a barra (`footer`) presa embaixo do item e os totais (`listFooter`) embaixo da lista; um de cada vez quando a área tem menos de 768 |
| Splitter | ok | ok | N/A | no celular a identidade mostra "a lista, depois o detalhe" (`X-DocNavegacao`); não há painéis lado a lado |
| SplitView | ok | ok | N/A | área de trabalho do computador: duas telas lado a lado, a aba do PageTabs (`value`) arrastada se encaixa numa metade; os painéis sem lado ficam montados e escondidos; `zoom` por painel |
| ScrollArea | ok | ok | adaptado | na web, barra fina na cor da borda forte e entra no Tab; no celular, o ScrollView com a barra do sistema |
| Scroller | ok | ok | adaptado | na web, setas nas pontas quando há mais conteúdo; no celular, rola com o dedo |

### Botões

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Icon | ok | ok | adaptado | os da Countify e, com outro nome, os do Tabler (`variant` outline ou filled), no traço do token; no celular, `react-native-svg` (`SvgXml`) com o mesmo desenho; a cor padrão vem do botão em volta (`ContentColor`), porque o React Native não herda cor; os do Tabler na web descem um a um, quando aparecem, e no celular vão no bundle |
| Loader | ok | ok | adaptado | na web, o círculo do logo com o arco dando a volta; no celular, o girador do sistema (`ActivityIndicator`): pequeno até md, grande em lg e xl. `delay` (ms, padrão 0) nos dois: guarda o lugar invisível até o tempo passar (num carregamento de tela, 1000, regra do Primer) |
| Button | ok | ok | adaptado | no celular é um `Pressable`, com `hitSlop` até o toque de 44 (botão de 36 ou 40); ao tocar, opacidade 0,8 em vez do véu do hover; numa coluna ocupa a largura toda; `variant="link"` sem sublinhado (não há hover nem foco de teclado no toque) |
| SplitButton | ok | ok | N/A | no app do celular, `Button.Group` com o último botão num `Menu.Target` |
| Button.Group | ok | ok | adaptado | na web, `role="group"` com `aria-label`; no celular, `View` com `role="group"` e o nome em `accessibilityLabel`; cantos e borda pelo lugar de cada botão no grupo. Botão dividido: na web, o `SplitButton`; no celular, o último botão (com nome) dentro de um Menu.Target |
| ActionIcon | ok | ok | adaptado | no celular o nome vai em `accessibilityLabel` (na web, `aria-label`) e o botão fica com 44 (o alvo do `Pressable`); na web, o sm tem 36 e ganha a área de 44 em volta só no toque |
| CloseButton | ok | ok | adaptado | igual ao ActionIcon |
| CopyButton | ok | ok | adaptado | no celular copia pelo `expo-clipboard` |
| FileButton | ok | ok | N/A | o React Native não tem seletor de arquivo; o app usa o `expo-document-picker` ou o `expo-image-picker` |
| Toggle | ok | ok | adaptado | no celular, papel `togglebutton` com `accessibilityState.checked` (na web, `aria-pressed`) |
| Toolbar | ok | ok | adaptado | na web, uma parada no Tab e setas entre os botões (padrão toolbar do WAI-ARIA); no celular, a barra com o papel toolbar |

### Feedback e superfícies

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Paper | ok | ok | adaptado | no celular o anel vira borda fina (o React Native não tem sombra por dentro); `padding` só na web |
| ActionList | ok | ok | N/A | no app do celular, monte com `Stack`, `Divider` e as linhas; `flush` tira o recuo dos lados |
| RecordList | ok | ok | N/A | no app do celular, a lista é um `FlatList` da tela, com as linhas do próprio app |
| QrCode | ok | ok | N/A | no app do celular, a câmera é do próprio aparelho: o QR é de quem lê |
| CameraFrame | ok | ok | N/A | só a aparência: ligar a câmera, pedir permissão e ler o código são do app. No React Native, a imagem vem da biblioteca de câmera do app |
| Card | ok | ok | adaptado | igual ao Paper; o `Card.Section` sabe se é o primeiro ou o último pelo `Card` (não há `:first-child`) |
| Divider | ok | ok | ok | |
| Badge | ok | ok | ok | contagem indisponível (não carregou) não aparece: nunca "0" no lugar (Primer) |
| ThemeIcon | ok | ok | adaptado | no celular passa a cor ao ícone por `ContentColor` |
| Avatar | ok | ok | adaptado | no celular a foto é uma `Image` (`uri`) |
| Indicator | ok | ok | ok | contagem indisponível: `disabled`, nunca "0" (Primer) |
| Kbd | ok | ok | ok | no celular serve a teclado físico (tablet) |
| Skeleton | ok | ok | adaptado | no celular pulsa com `Animated`; para com "reduzir movimento". `delay` (ms, padrão 0): guarda o lugar invisível (opacidade 0) e recomeça a contar quando `visible` volta |
| SkeletonLoader | ok | ok | ok | não existe no Mantine: as formas do "Carregando" da Countify prontas (texto, cartões de número, lista, cartão, ficha com rótulo e caixa do campo, tabela com cabeçalho e `columns` colunas). `delay` padrão 1000 nos dois (Primer: abaixo de 1 s não se mostra carregando): a área guarda a altura dos blocos com opacidade 0 e segue com o status e `aria-busy` (web) / `busy` (celular) |
| Splash | ok | ok | N/A | não existe no Mantine: a abertura de um programa, com a marca (o SVG do programa) no meio da tela, desenhada pelo traço forma a forma (`pathLength={1}`, `data-step`) e preenchida; o grupo `data-spin` gira enquanto a carga continuar; `message` abaixo da marca; `delay` como o do Loader; o status anuncia o texto quando aparece. O desenho é CSS em cascata no SVG, que o React Native não tem: no celular a abertura é a do sistema (splash screen) |
| SkeletonMask | ok | ok | N/A | não existe no Mantine: o conteúdo de verdade vira os blocos do "Carregando" no mesmo lugar e tamanho, sem clique, foco nem leitura (`inert`), com `aria-busy` e o status "Carregando". Funciona pelo CSS em cascata, que o React Native não tem: no celular, `Skeleton visible` em volta de cada bloco ou o SkeletonLoader |
| Progress | ok | ok | ok | |
| RingProgress | ok | ok | adaptado | no celular, `react-native-svg` |
| SemiCircleProgress | ok | ok | adaptado | no celular, `react-native-svg` |
| Alert | ok | ok | adaptado | no celular, `accessibilityLiveRegion` (Android) e papel `alert`; o contêiner não agrupa, para o botão de fechar continuar alcançável |
| Notification | ok | ok | adaptado | igual ao Alert; a fila e a posição na tela ficam em `@countify-oficial/notifications` |
| EmptyState | ok | ok | ok | `variant="error"` nos dois ("degraded experiences" do Primer): esta parte não carregou, o resto da tela segue; ícone de alerta em texto 2, título padrão `messages.loadFailed`, `onRetry` põe o "Tentar de novo"; papel `alert` (web `role`, celular `accessibilityRole`) |
| Announcement | ok | ok | adaptado | a novidade que fica até ser dispensada ("Nova versão do agente"), num cartão com o ThemeIcon. Na web, região com o nome do título; ao dispensar, o foco vai para o próximo focável (ou o anterior) e `storageKey` lembra a dispensa no `localStorage`. No celular, sem `storageKey`: o app guarda a dispensa no armazenamento dele e passa `opened`; o contêiner não agrupa, para o × continuar alcançável |
| HelpTip | ok | ok | adaptado | no celular a explicação abre numa folha (painel de 380 a partir de 768), sem `position`; fecha no botão, no véu ou no voltar do Android |

### Tipografia

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Title | ok | ok | adaptado | no celular, `accessibilityRole="header"` (sem h1–h6) |
| Code | ok | ok | ok | |
| Mark | ok | ok | ok | |
| Highlight | ok | ok | ok | |
| Blockquote | ok | ok | ok | |
| List | ok | ok | adaptado | no celular, marcadores e números desenhados em Text |
| Anchor | ok | ok | adaptado | no celular abre o endereço pelo sistema (`Linking`); sem hover, o sublinhado é sempre ou nunca. Padrão `underline="always"` nos dois (Primer: link em texto corrido sublinhado, fino e um pouco abaixo da letra na web); navegação sem sublinhado: o `Breadcrumbs` tira o do Anchor (fica o do hover), o botão-link do `Bubble` usa `hover` |
| Typography | ok | ok | N/A | estiliza HTML comum; o React Native não tem HTML |

### Dados

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Image | ok | ok | adaptado | no celular, `Image` com `uri`; o alt vira `accessibilityLabel` |
| BackgroundImage | ok | ok | adaptado | no celular, `View` com a `Image` cobrindo o fundo (o `ImageBackground` do React Native está obsoleto) |
| ColorSwatch | ok | ok | ok | |
| NumberFormatter | ok | ok | ok | o mesmo `formatNumber` (no provider) nas duas plataformas |
| RollingNumber | ok | ok | adaptado | no celular rola com `Animated` |
| StatCard | ok | ok | ok | não existe no Mantine: o cartão de número do mockup (W-Hoje, W-Indicadores). A variação é lida com o sentido ("alta de 12%"), na web por texto escondido e no celular pelo `accessibilityLabel` |
| Meter | ok | ok | adaptado | não existe no Mantine: o bloco da meta (W-Hoje) e da conversão (W-Indicadores, `size="lg"`) sobre o Progress; com `sections`, a barra em partes (Usage Bar, protótipo de 04/12/2026), uma barra só com a legenda em texto e todas as partes no `aria-valuetext`. Na web a barra é `role="meter"` com `aria-valuetext`; o React Native não tem esse papel: no celular é `progressbar` com `accessibilityValue` (min, max, now e text); as listras da parte em andamento são `react-native-svg` |
| Attachment | ok | ok | adaptado | não existe no Mantine (protótipo de 04/12/2026): fica no core, não no dropzone, porque serve a qualquer lista de documentos e ao celular (o dropzone não existe lá). Botões com o nome do arquivo no rótulo; o erro é `role="alert"`. No celular, o nome abre por `Pressable` (onOpen ou `Linking` com href) e a lista é `accessibilityRole="list"` |
| FileIcon | ok | ok | ok | não existe no Mantine (protótipo de 04/12/2026): o tipo sai da extensão ou do MIME (`fileKind` no provider, o mesmo nas duas plataformas); decorativo sem `label` |
| OverflowList | ok | ok | ok | conta pelos itens (`maxVisible`), não mede a largura |
| Table | ok | ok | N/A | a identidade troca a tabela por lista no celular (`X-DocNavegacao`: "Lista com mais de dois números → Tabela"). `density` (condensed, normal, spacious: recuo vertical de 8, 12 e 16; `verticalSpacing` manda mais) só na web |
| DataGrid | ok | ok | N/A | planilha de edição em massa (teclado, colar do Excel, 10.000 linhas): a identidade não tem planilha no celular, onde a tabela já vira lista; ajuste de estoque e preço no celular é tela de item (lista + formulário) |
| DataList | ok | ok | ok | |
| DataTable | ok | ok | N/A | é a `Table` pronta; na web estreita, `narrowLayout="list"` vira fichas. No app do celular, as mesmas linhas viram lista (`M-Lojas`, `M-Usuarios`, `M-Indicadores`), não cartões com as colunas: cada linha junta os campos em texto ("Ribeirão Preto · SP", "38% · 31 peças"), escolhidos por tela, sem cabeçalho que ordena, sem caixa de marcar e com "Ver todos" no lugar da paginação. Monte com `NavLink` (a linha de 64) ou `DataList`, e `EmptyState` e `Skeleton`. Padrões do Primer, só na web: célula vazia em branco (sem "—"); `numeric` alinha à direita com o cabeçalho e algarismos de largura igual; começa ordenada pela primeira coluna `sortable`, crescente (`defaultSort` escolhe outra, `null` nenhuma; em `manual`, não); `paginated` liga 20 por página (com `pageSizeOptions` sem tamanho, 20 se for uma delas); `density`; `error` (+ `onRetry`) põe o EmptyState de falha no corpo no lugar de "Nada para mostrar"; os blocos de `loading` esperam 1 s. Linha que abre (`expandedRowContent`, seta com `aria-expanded` e detalhe na largura toda; em lista, embaixo da ficha) e linhas por página (`pageSizeOptions`, "1–25 de 412"; no celular da web, contagem e setas numa linha e o seletor no fim): só na web, porque no app do celular a lista abre a tela do item e termina em "Ver todos", sem páginas |
| Timeline | ok | ok | ok | |
| ChangeList | ok | ok | adaptado | não existe no Mantine: o "o que mudou no cadastro" (histórico, auditoria), uma `ol` com quem, quando e os campos. Na web, tabela Campo \| Antes \| Depois com `<del>`/`<ins>`; em espaço estreito (container < 600) cada campo vira um par, o nome em cima e antes → depois embaixo. No celular, sempre os pares; o leitor de tela lê cada par como "Campo, Antes: …, Depois: …" (quando os valores são texto), porque não anuncia o risco |
| NotificationList | ok | ok | adaptado | a lista dos Avisos (W-Avisos e M-Avisos), agrupada por dia (`groupByDay` do provider, nas duas plataformas). Na web, uma parada no Tab e setas, Home e End entre os avisos; o escolhido com `aria-current`. No celular, cada dia num cartão com linhas separadas pela divisória (M-Avisos), sem setas (não há teclado); o toque avisa o app, que abre o detalhe |
| Bubble | ok | ok | adaptado | a bolha do protótipo (item 11): a pessoa (`end`) na cor do botão principal, o assistente no fundo da tela; erro com "Não enviada" e "Tentar de novo". No celular a conversa fica no fundo da tela, então a bolha do assistente é o cartão; com texto simples, a bolha é um elemento só para o leitor de tela ("Assistente, 14:32, texto"); com conteúdo rico, ele lê o texto sem quem falou |
| Message | ok | ok | adaptado | na web, um `article` com o nome "quem falou, hora"; `grouped` some com o avatar (guarda o lugar) e o cabeçalho. O React Native não tem article: quem falou e a hora vão no nome da bolha de texto (Bubble) |
| Trace | ok | ok | adaptado | os passos do assistente numa lista; o resumo ("Feito em 3 passos", "Pensando…") abre e fecha (`aria-expanded`; no celular, `accessibilityState.expanded`); o estado de cada passo vai em texto (web: escondido depois do título; celular: o nome do ícone) |
| ChatComposer | ok | ok | adaptado | cresce com o texto até `maxRows` e rola (web: `field-sizing`, como o Textarea com autosize; navegador sem ele fica numa linha que rola). Na web, Enter envia, Shift+Enter quebra e a composição de texto (IME) não envia; no celular, a tecla de quebra de linha quebra a linha e envia pelo botão |
| MessageScroller | ok | ok | adaptado | `role="log"` com `aria-live="polite"` e `aria-busy` enquanto a resposta chega; segura a leitura ao entrar mensagem em cima (a âncora do navegador fica desligada). No celular, `ScrollView` com `maintainVisibleContentPosition` (no lugar da FlatList invertida, para ter a mesma API de filhos) e `accessibilityLiveRegion` (só Android) |
| Spoiler | ok | ok | adaptado | no celular mede a altura pelo `onLayout` |
| Collapse | ok | ok | adaptado | na web anima pela grade (CSS); no celular, a altura medida com `Animated` |
| Accordion | ok | ok | adaptado | no celular, `accessibilityState.expanded`; sem navegação por setas (não há teclado) |
| Marquee | ok | ok | adaptado | 50 px/s (aprovado em 13/11/2026); para com o mouse ou o foco na web e enquanto o dedo segura no celular; parada para quem pediu menos movimento |

### Campos

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Input, InputBase | ok | ok | adaptado | no celular o foco e o erro são borda (não há anel por dentro) e o recuo diminui junto, para o texto não pular |
| TextInput | ok | ok | ok | web: `variant="cell"` (também no PillsInput/TagsInput) para o campo dentro da tabela, como a célula de uma planilha |
| Textarea | ok | ok | adaptado | no celular, sem autosize (o campo de várias linhas do sistema já cresce) |
| PasswordInput | ok | ok | ok | |
| FilterBar | ok | ok | N/A | no app do celular, monte com `SearchInput`, `FilterChip` e `Drawer` |
| FilterSelect | ok | ok | N/A | filtro de uma escolha para a `FilterBar`, que também é só da web; no app do celular, monte com `FilterChip` e `Select` |
| FormFooter | ok | ok | N/A | no app do celular, os botões ficam no fim da tela |
| SearchInput | ok | ok | adaptado | no celular, sem atalho de teclado (`shortcut`) nem Esc (não há teclado físico); teclado do sistema com a tecla "buscar" |
| NumberInput | ok | ok | adaptado | no celular, teclado numérico do sistema; sem setas do teclado |
| NativeSelect | ok | ok | N/A | o React Native não tem `<select>`; no celular, use Select (passo da Combobox), que abre a folha |
| FileInput | ok | ok | N/A | igual ao FileButton: no celular, `expo-document-picker` |
| ImageInput | ok | ok | N/A | igual ao FileButton: no celular, o `expo-image-picker` (câmera e galeria). Arrastar e colar só no computador; `reduceImage` usa o canvas do navegador. `compact`: só a miniatura de 56 (ou `compactSize`), a foto grande numa janela com Trocar e Remover |
| JsonInput | ok | ok | ok | |
| MaskInput | ok | ok | ok | a máscara (`applyMask`) é a mesma nas duas plataformas |
| PhoneInput | ok | ok | ok | Brasil, com DDD; fixo e celular |
| OneTimeCodeInput | ok | ok | N/A | no app do celular, o `PinInput` já recebe o código do SMS |
| PinInput | ok | ok | adaptado | em espaço estreito as caixas encolhem, também com `centered` (no meio, para as telas de entrada); `groupSize` põe um traço a cada N caixas (123–456); no celular a primeira caixa recebe o código do SMS (`oneTimeCode`, `sms-otp`) |
| Fieldset | ok | ok | adaptado | no celular `disabled` bloqueia o toque no grupo (não há `<fieldset>`) |

### Escolhas

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Checkbox (+ Group) | ok | ok | adaptado | na web, a caixa do sistema na cor de destaque (`accent-color`, como no mockup); no celular, desenhada (o React Native não tem caixa); `readOnly` só na web |
| Radio (+ Group) | ok | ok | adaptado | igual ao Checkbox; `readOnly` no grupo, só na web |
| Switch (+ Group) | ok | ok | adaptado | na web, desenhado com as medidas do mockup; no celular, o `Switch` do sistema nas cores da identidade, com a linha toda tocável; `readOnly` só na web |
| Chip (+ Group) | ok | ok | ok | `minColWidth` no grupo (chips do mesmo tamanho) só na web |
| SegmentedControl | ok | ok | adaptado | na web, setas do teclado entre as opções (são radios) |
| Rating | ok | ok | ok | a estrela foi acrescentada ao conjunto de ícones (não existia na 0.1.0) |
| Slider, RangeSlider | ok | ok | adaptado | no celular, papel `adjustable`: o leitor de tela aumenta e diminui deslizando o dedo |
| HueSlider, AlphaSlider | ok | ok | adaptado | igual ao Slider; o trilho de cor é um gradiente do `react-native-svg` |
| AngleSlider | ok | ok | adaptado | igual ao Slider |
| ColorPicker | ok | ok | adaptado | a área de saturação e brilho é um gradiente do `react-native-svg`; no leitor de tela, ajusta a saturação |

### Sobreposições

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Overlay | ok | ok | ok | o véu da identidade (scrim a 72%) |
| LoadingOverlay | ok | ok | ok | |
| Modal | ok | ok | adaptado | `footer` só na web; no celular, o `Modal` do sistema; o voltar do Android fecha; `accessibilityViewIsModal` |
| Drawer | ok | ok | adaptado | folha que sobe no celular e painel de 380 a partir de 768 (identidade); no celular, o `Modal` do sistema |
| Dialog | ok | ok | adaptado | no celular não há portal: ponha no topo da tela |
| Affix | ok | ok | adaptado | igual ao Dialog |
| ActionBar | ok | ok | adaptado | igual ao Dialog. O ⋯ com as ações que não cabem é só da web: ele nasceu da `DataTable`, que o app do celular não tem |
| Popover | ok | ok | adaptado | no celular abre numa folha que sobe (a identidade troca popover por folha) |
| Menu | ok | ok | adaptado | no celular, uma folha com as ações em linhas de 56 |
| Submenu e itens marcáveis (`Menu.Sub`, `Menu.CheckboxItem`, `Menu.RadioGroup` + `Menu.RadioItem`) | ok | ok | adaptado | no celular não há "ao lado" nem mouse: o `Menu.Sub` troca a folha pelos itens dele, com "Voltar" em cima (como o Cascader); os itens marcáveis são os mesmos, com papel checkbox/radio e o estado marcado para o leitor de tela. Na web, setas não invertem em RTL porque o Menu ainda não trata direção |
| Menu de contexto (`Menu trigger="context"`) | ok | ok | adaptado | no celular não há clique direito nem teclado: o toque longo no alvo abre a mesma folha do Menu (o gesto de "mais opções" do Android e do iOS), e o toque comum continua do alvo |
| HoverCard | ok | ok | adaptado | no celular não há hover: abre numa folha com o toque longo |
| Tooltip | ok | ok | adaptado | no celular aparece enquanto o dedo segura o alvo e vira a dica do leitor de tela; `shortcut` (o atalho em Kbd à direita do texto, Ctrl vira ⌘ no Mac) só na web e no Electron: no toque não há teclado nem hover para descobrir atalhos |
| ColorInput | ok | ok | adaptado | no celular o seletor abre numa folha |
| FloatingIndicator | ok | ok | N/A | depende do tamanho medido no DOM; no celular, Tabs e SegmentedControl já desenham o escolhido |
| FloatingWindow | ok | ok | N/A | janela que se arrasta é do computador; no celular, use Drawer |
| Tour | ok | ok | adaptado | no celular os passos aparecem numa folha, sem recorte em volta do alvo |
| Menubar | ok | ok | N/A | barra de menus do aplicativo de computador (Electron); no celular, a navegação é o menu de abas embaixo |

### Combobox

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Combobox | ok | ok | adaptado | na web, o padrão WAI-ARIA 1.2 (o foco fica no campo; `aria-activedescendant`); no celular, as opções abrem numa folha. `description` na opção: texto menor embaixo do rótulo; entra no nome lido da opção, nas duas plataformas |
| Select | ok | ok | adaptado | no celular, o campo abre a folha com as opções (e a busca, com searchable); `description` em cada item de `data` aparece embaixo do rótulo e entra na busca, nas duas plataformas; `loading`, `loadError` e `onRetry` (as opções vêm do servidor) só na web |
| IconPicker | ok | ok | N/A | escolher ícone é tarefa de quem configura, no computador; no celular, use Select com os nomes |
| MultiSelect | ok | ok | adaptado | igual ao Select (inclusive a `description` dos itens); a folha marca e desmarca sem fechar; `loading`, `loadError`, `onRetry` e `readOnly` só na web |
| Autocomplete | ok | ok | adaptado | no celular, as sugestões aparecem logo abaixo do campo (não flutuam); `loading`, `loadError` e `onRetry` só na web |
| TagsInput | ok | ok | adaptado | no celular, o "OK" do teclado cria a etiqueta; as sugestões ficam só na web. `sortable`, `lockedValues`, `pillDescription` e `editable` ainda só na web (no celular da web, arrasta com o dedo) |
| Pill, PillsInput | ok | ok | ok | a `description` da Pill (texto menor depois do nome) ainda só na web |
| ComboboxPopover | ok | ok | adaptado | no celular abre na folha (o "Chip de filtro" do mockup: "mostra a escolha e abre a folha") |
| Cascader | ok | ok | adaptado | na web, uma coluna por camada (setas andam, direita entra, esquerda volta); no celular, a folha mostra uma camada por vez, com "Voltar" |
| TreeSelect | ok | ok | adaptado | na web, a árvore abre embaixo do campo; no celular, numa folha. Com `multiple`, caixas de marcar (o pai fica meio marcado) |
| Mentions | ok | ok | adaptado | na web, a lista flutua sob o campo (a caixa de texto não pode ter papel combobox: fica `aria-controls` + `aria-activedescendant`); no celular, as pessoas aparecem logo abaixo do campo e a menção é a do fim do texto quando o sistema não informa o cursor |

### Navegação

| Componente | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| Tree | ok | ok | adaptado | na web, `role="tree"` com setas, Home/End, direita abre, esquerda fecha ou volta ao pai; no celular, linhas de 44 que abrem e fecham ao toque (o React Native não tem papel de árvore: cada linha anuncia aberta/fechada e escolhida/marcada). Com `onMove`, reordena arrastando ou com Alt + setas; no celular ainda não reordena |
| Tabs | ok | ok | adaptado | variantes da identidade: segmented (o "Segmentado"), pills (a pílula do menu) chips (a fileira de `M-Instalacao`, que rola) e, só na web, line (sublinhadas, coladas numa lista). No celular, sem teclado: tocar abre; os chips rolam num ScrollView; sem orientação vertical |
| NavLink | ok | ok | ok | a "Lista: Linha de 64"; `size="sm"` é a linha compacta do menu lateral (no recolhido, só da web, vira o ícone e os filhos abrem ao lado); com filhos, abre um nível abaixo |
| PageTabs | ok | ok | N/A | telas abertas em abas é coisa do computador; no celular, as abas embaixo (`AppShell.TabBar`). `onReorder`: arrastar e Alt + seta para o lado; `value` leva a aba até a SplitView; `paired` marca a do lado |
| Pagination | ok | ok | ok | não há paginação no mockup (ele usa "Ver todos" no fim da lista); botões de 44 com canto 12, como as setas de mês. `withPages={false}` é a forma compacta da 0.1.0 ("21–40 de 340"). O seletor "Linhas por página" fica no rodapé da `DataTable` (`pageSizeOptions`), não na `Pagination` isolada, nem no celular (lá não há páginas) |
| Stepper | ok | ok | ok | barras da 0.1.0 (o mockup não tem passos) e "2 de 4 · Nome"; com `onStepClick`, as barras viram botões de 44 |
| Burger | ok | ok | ok | ícone `menu` aprovado em 13/11/2026; a identidade não esconde o menu (abas embaixo no celular, menu no topo no computador) |
| Breadcrumbs | ok | ok | N/A | no celular, a identidade usa o cabeçalho com Voltar ("Voltar leva à tela de origem", `X-DocNavegacao`) |
| TableOfContents | ok | ok | N/A | segue títulos com âncora (`#id`) e a rolagem da página, que não existem no React Native; no celular, use NavLink numa lista |

## Pacotes de extensão

| Pacote | Web | Electron | Celular | Motivo |
|---|---|---|---|---|
| notifications | ok | ok | adaptado | `notifications.show()` de qualquer lugar; um aviso por vez, some em 4 s (0.1.0). Na web, para com o mouse ou o foco e, com um botão embaixo dele, sobe até o primeiro espaço livre (26/12/2026): até o meio da tela sem cobrir nada; sem espaço, por cima de um campo de digitar, e não de um botão. Procura de novo quando a tela rola ou muda. No celular, fica acima das abas e recebe `bottomInset` (área dos gestos) |
| modals | ok | ok | ok | `modals.open()`, `openConfirmModal()` (o "Alerta no centro" do W-Confirmar e do M-Confirmar) e `openContextModal()` com janelas registradas no `ModalsProvider` |
| dates: Calendar | ok | ok | ok | o calendário do M-Periodo nas duas plataformas (escolha de 13/11/2026); na web, `role="grid"` com setas, PageUp/PageDown e Home/End. O título sobe de nível (protótipo de 04/12/2026, item 4): os 12 meses do ano (3 × 4, "jan"…"dez") e, no ano, 12 anos (de 12 em 12, a grade cheia: 2016 a 2027); escolher desce, Esc volta um nível sem fechar o seletor, meses e anos fora de minDate/maxDate/excludeDate ficam apagados; grades de mês e de ano também `role="grid"` com setas, Home/End, PageUp/PageDown e Enter; casas de 44. `defaultLevel` abre nos meses ou nos anos (data de nascimento) e `maxLevel="month"` desliga a troca. Vale também no DatePicker, DateInput e DateTimePicker. No celular, tocar no título faz o mesmo (sem Esc: escolher desce) |
| dates: DatePicker | ok | ok | adaptado | campo de 56 (M-Espaco) que abre o calendário: popover na web, folha no celular (painel de 380 no tablet). Período e atalhos usam "Aplicar"; atalhos em chips no celular e em lista ao lado a partir de 768 (W-Periodo) |
| dates: DateInput | ok | ok | adaptado | data digitada com máscara (48, OutraData); o ícone abre o calendário (popover na web, folha no celular) |
| dates: DateTimePicker | ok | ok | adaptado | dia e hora na mesma janela; o mockup não tem seletor de hora, então a hora é o campo de 24 h |
| dates: TimeInput | ok | ok | ok | campo de texto de 24 h ("10:00"), como Abre e Fecha do M-Loja: sem ícone nem lista |
| dates: EventCalendar | ok | ok | adaptado | o mockup não tem calendário de eventos: usa a grade e o dia do Calendar (M-Periodo), chips do Badge com o tom do evento e o Popover no "+N mais" (web: `role="grid"` com setas como o Calendar; Tab entra nos eventos do dia em foco). No celular, sete colunas de chips teriam uns 50 de largura e o título não caberia, então o mês fica como o Calendar, com até 3 pontos de 8 (o do Badge `dot`) nos dias com evento, e a lista do dia escolhido embaixo (linhas de 44 com o Badge `dot`), como as agendas do sistema. Mesma API; `maxEventsPerDay` só vale na web |
| charts: LineChart, BarChart, BarList, ScatterChart, Heatmap, FunnelChart | ok | ok | ok | os gráficos do mockup (W-Hoje, W-Comparar, W-Montar, M-Montar, W-Analises, W-Indicadores), em SVG nas duas plataformas (react-native-svg no celular); a tabela de dados vai escondida na web e vira o resumo falado no celular |
| charts: AreaChart, PieChart, DonutChart, RadarChart, Sparkline | ok | ok | ok | a identidade não desenha esses tipos; feitos com valores aprovados em 13/11/2026, **a confirmar com o design** |
| charts: ChartLegend | ok | ok | ok | a legenda do mockup (linha de 20 × 8, quadrado de 12) |
| charts: BarChart com várias séries (lado a lado ou empilhadas), ComboChart | ok | ok | ok | o mockup compara lojas em gráficos separados na mesma escala (W-Comparar); as séries juntas usam as cores das séries e os traços que já existem, aprovadas em 18/11/2026; o combinado põe linhas (a meta tracejada, a conversão no eixo da direita) sobre as barras |
| charts: dica (linha, área, barras, combinado, Sankey) | ok | ok | ok | web: mouse, toque (arrasto na horizontal) e teclado (controle deslizante: setas, Home, End, Esc; fala o rótulo e os valores do ponto); celular: aparece enquanto o dedo está no gráfico e segue o arrasto, como o Tooltip; a mesma aparência do Tooltip, com a linha-guia na `text3` |
| charts: SankeyChart | ok | ok | ok | a identidade não desenha Sankey; sem valor novo: etapas como a barra de conversão do funil em pé (16, canto 2, `accent`), vão de 16 entre etapas, faixas em curva na série a 18% (como a área), nome e número em negrito com a parte da entrada (o rótulo do `FunnelChart`); colunas pela profundidade do grafo; fluxo que fecharia um ciclo, etapa com id repetido ou desconhecida ficam de fora com aviso no console (escolha de 18/11/2026); dica no fluxo mais perto (mouse, toque, setas), com o fluxo realçado; aprovado em 18/11/2026 |
| carousel | ok | ok | adaptado | cartões com encaixe que sangram à direita no celular (como as fileiras de chips do M-Datas); setas de 44 na web; o contador "2 de 5" no lugar de pontos (escolha de 13/11/2026). No celular, rola com o dedo e para no encaixe |
| dropzone | ok | ok | N/A | arrastar e soltar arquivos não existe no celular; lá, use o FileButton ou a câmera e a galeria do sistema |
| spotlight | ok | ok | N/A | busca rápida por teclado (Ctrl+K / ⌘K); no celular, a identidade põe a busca no topo de cada lista ("Busca no topo da lista") |
| code-highlight | ok | ok | ok | bloco mono com realce em papéis que já existem e o link "Copiar" (escolha de 13/11/2026, a confirmar); o mockup só mostra código em mono, sem fundo |

