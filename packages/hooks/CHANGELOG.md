# @countify-oficial/hooks

## 0.6.0

### Minor Changes

- b19aa6c: O contorno de seleção, foco e erro tem a mesma espessura nos quatro lados, em todo componente e também com zoom. No Safari, em telas em que a proporção dava número quebrado, um lado saía mais grosso que o outro.

### Patch Changes

- 88efae3: O pacote diz a licença que o repositório já tem: MIT.

## 0.5.0

### Minor Changes

- cbd0d1e: CountifyProvider: `referenceScreen`, a tela em que o app foi desenhado. Em qualquer monitor com mouse, tudo sai no mesmo tamanho proporcional dela; o zoom da pessoa continua por cima. Sem a prop, nada muda. `useScreenScale()` dá a escala a quem compara uma largura medida com um número.
  
  `onFontsReady(fn)` (hooks) avisa quando a letra do app está pronta, para quem mede texto medir de novo.

## 0.4.2

### Patch Changes

- useIdle descarta horário no futuro na chave compartilhada em vez de tratá-lo como agora.

## 0.4.1

### Patch Changes

- useIdle volta a contar o prazo depois da primeira ociosidade e ignora horário futuro na chave compartilhada.

## 0.4.0

### Minor Changes

- `useIdle(ms, { shareKey })`: true quando ninguém mexe há `ms`; com `shareKey`, a atividade de outra janela da mesma origem conta. Para bloquear a tela de um computador compartilhado.

## 0.3.0

### Minor Changes

- ef1489f: Quatro padrões do GitHub Primer. Carregando só depois de 1 s: `delay` (ms) no `SkeletonLoader` (padrão 1000), no `Skeleton` e no `Loader` (padrão 0); enquanto espera, guarda o lugar invisível e segue com `aria-busy`; os blocos do `loading` da `DataTable` também esperam 1 s; hook novo `useDelay`. DataTable (web): célula vazia em branco (sem "—"), começa ordenada pela primeira coluna `sortable` (crescente; `defaultSort={null}` começa sem ordem), `paginated` liga 20 por página (com `pageSizeOptions`, 20 se for uma delas), `density` ("condensed" | "normal" | "spacious", também na `Table`), `error` e `onRetry` mostram a falha no corpo. Falha numa parte da tela: `EmptyState variant="error"` com `onRetry` ("Tentar de novo") e mensagem nova `loadFailed` ("Esta parte não carregou"). `Anchor` sublinhado por padrão (`underline="always"`); o `Breadcrumbs` tira o sublinhado dos links do caminho. Badge e Indicator: contagem indisponível não aparece (nunca "0").

## 0.2.0

### Minor Changes

- bbc5928: `useFileDrop({ check, onDrop, disabled })`: o estado do arrasto de arquivos e os handlers da área (web), sem piscar ao passar por um filho. Usado pelo ImageInput e pelo Dropzone.

## 0.1.1

### Patch Changes

- 70568ce: useControllableState: no modo controlado, se o pai recusa uma mudança (o `value` não muda), pedir a mesma mudança de novo volta a chamar o `onChange` (antes o segundo clique numa aba guardada por um confirm era ignorado). useMediaQuery (e o useReducedMotion): uma MediaQueryList e um ouvinte por query, divididos entre todos os componentes, em vez de um por instância. O build do React Native deixa o `react-native` e o `expo-clipboard` de fora do pacote mesmo sem estarem nas `peerDependencies`.
- 70568ce: React Native e `expo-clipboard` saem das `peerDependencies` (opcionais só em `peerDependenciesMeta`): vindo do GitHub Packages, o npm os tratava como obrigatórios e instalava o React Native e o Expo num app de Electron.
