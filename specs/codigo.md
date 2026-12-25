# Organização do código

```
packages/
  tokens/          @countify-oficial/tokens: a única fonte de cor, medida, letra e movimento
  hooks/           @countify-oficial/hooks: hooks da web e do React Native
  provider/        @countify-oficial/provider: CountifyProvider (tema, modo, textos)
  core/            @countify-oficial/core: componentes da web e do Electron (React + CSS Modules)
  native/          @countify-oficial/native: componentes do React Native (mesma API do core)
  icons-tabler/    @countify-oficial/icons-tabler: os SVGs do Tabler Icons (MIT), sem alteração, e os módulos gerados deles
  tsconfig/        @countify-oficial/tsconfig: base estrita (privado)
  eslint-config/   @countify-oficial/eslint-config: regras comuns (privado)
apps/
  docs/            Storybook da web (privado); desktop-demo e mobile-demo vêm depois
docs/              TOKENS_COUNTIFY.md e MATRIZ_COMPONENTES.md (o código e o Storybook leem de lá)
specs/             a base: regras, segurança (OWASP ASVS), organização e como criar um componente
```

## Tokens

- `src/colors.ts` e `src/scales.ts` têm os valores. Os papéis de cor (`accent`, `up`, `warn`…) apontam para um degrau
  das escalas quando o tom existe nelas; os que não existem (fundos e bordas do escuro, por exemplo) são o hex da
  identidade.
- `src/css.ts` gera as variáveis `--cf-*`. O `pnpm build` grava `dist/tokens.css`. Nenhum CSS de componente escreve
  hex, px de medida ou fonte: usa estas variáveis.
- `src/native.ts` entrega o que o React Native pede em outro formato (família por peso, altura de linha em px,
  sombra em props). Cores e tamanhos são os mesmos objetos da web.

## Build

Cada pacote compila com tsup para `dist/` (ESM, CJS e `.d.ts`). O Turborepo roda `build` antes de `typecheck`, `lint`
e `test` dos pacotes que dependem dele. O `dist/` não vai para o git: o pacote é publicado no registry privado.
A exceção é o `icons-tabler`: o `scripts/build.mjs` gera o `dist/` direto dos SVGs (um módulo por ícone e os mapas
da web e do celular), sem tsup.

## Web e React Native no mesmo pacote

O que muda por plataforma fica em `arquivo.native.ts(x)` ao lado de `arquivo.ts(x)`. Cada pacote tem duas entradas,
`src/index.ts` (web) e `src/index.native.ts`, e o tsup gera `dist/index.js` e `dist/index.native.js`. O `package.json`
aponta a nativa na condição `react-native` dos `exports`: o Metro escolhe sozinho, e o app importa o mesmo nome nas
duas plataformas. Testes: os da web em `test/` (Vitest), os do React Native em `test-native/` (Jest).

## Tema, modo e textos

O `@countify-oficial/provider` guarda o contexto: o tema (ajustes por componente: `defaultProps`, `classNames`, `styles`),
o modo e os textos. Componentes leem com `useComponentProps(nome, padrão, props)` (padrão < tema < props) e
`useComponentTheme(nome)`.

- Web: as variáveis seguem `prefers-color-scheme`; com `light` ou `dark`, o provider grava `data-cf-color-scheme` no
  `<html>` e o CSS segue. Em "auto", tira o atributo.
- React Native: o provider lê o modo do aparelho (`useColorScheme`) e entrega `colors` do modo em uso.
- Cores e medidas não estão no tema: vêm sempre do `@countify-oficial/tokens`.
- `locale` (padrão pt-BR) e as funções de texto das duas plataformas (`formatNumber`, `highlighter`) também ficam no
  provider: o core e o native usam as mesmas.
- **O dia de hoje**: `new Date()` não entra em componente para saber que dia é. Lê-se `currentDay(useCountifyTheme().today)`:
  o app pode dizer o dia no provider, pela hora do servidor. Detalhes em `features/0004-dia-de-hoje.md`.

## Componentes

- Uma pasta por componente: `src/Text/Text.tsx` e, na web, `Text.module.css`. O `src/index.ts` exporta o componente e
  os tipos. Os testes ficam em `test/` (um arquivo por componente); as histórias, em `apps/docs/stories/`.
- **Polimorfismo**: `component` troca o elemento (`<Text component="label">`) e traz as props e o ref dele
  (`PolymorphicProps` em `src/polymorphic.ts`). O ref é uma prop comum (React 19), sem `forwardRef`.
- **Props**: `useComponentProps(nome, {}, props)` aplica os `defaultProps` do tema; o padrão do componente fica na
  desestruturação (`size = "md"`). Ordem: padrão < tema < props.
- **CSS (web)**: cada `.module.css` só usa variáveis `--cf-*`. O componente passa os valores das props como variáveis
  próprias (`--text-size: var(--cf-font-size-md)`) e marca o estado em data-attributes (`data-disabled`,
  `data-size`), que o CSS e o app podem usar. O tsup junta todos os módulos em `dist/index.css`, com classes locais
  (`Text_root`): o app importa uma vez `@countify-oficial/core/styles.css`.
- **Styles API (web)**: `useStyles(nome, classes, props)` monta `className` e `style` de cada parte: CSS Module < tema
  (`classNames`/`styles`) < props. `className` e `style` soltos vão para a raiz.
- **React Native**: mesmo nome e mesmas props; estilo com `StyleSheet` e os valores do `@countify-oficial/tokens`
  (cores do modo em uso por `useCountifyTheme().colors`). O tema entra por `styles.root`. Botões têm alvo de toque de
  44 no mínimo e `accessibilityRole`; o que não existe no celular está na `MATRIZ_COMPONENTES.md` com o motivo.
- **Espaço**: as props de espaço recebem `Spacing` (`xs`–`xl` ou um degrau da grade de 4, `3` = 12). Na web viram
  `var(--cf-spacing-*)` ou `var(--cf-space-*)` (`spacingVar`); no celular, px (`resolveSpacing`, dos tokens).
- **Ponto de quebra**: `Responsive<T>` é um valor ou `{ base, sm, lg }`. Na web, `responsiveVars` grava `--nome`,
  `--nome-sm` e `--nome-lg`, e o CSS Module escolhe em `@media (min-width: 768px)` e `(min-width: 1280px)` (media
  query não aceita variável; o `test/css.test.ts` confere que os números são os de `tokens.breakpoints`). No
  celular, `useResponsive` escolhe pela largura da tela.
- **Proporção da tela** (web): o app diz em que tela foi desenhado (`referenceScreen` no `CountifyProvider`), e em qualquer
  monitor com mouse tudo sai no mesmo tamanho proporcional dela. A conta mora só em `hooks/src/screenScale.ts`; aqui não há
  tela de referência de nenhum app. Detalhes em `features/0003-proporcao-da-tela.md`. Por isso:
  - medida em px só por token (`calc(N * var(--cf-px))`, gerado em `css.ts`), e letra em rem;
  - número recebido numa prop vira CSS por `sizeValue`, nunca `${n}px`;
  - largura medida se compara com o número do desenho vezes `useScreenScale()`, e `@container` é em rem. Os cortes de
    `@media` e do `useMediaQuery` seguem sozinhos, desde que comecem por `(`: `screen and (max-width: …)` não segue;
  - quem mede texto mede de novo com `onFontsReady` (hooks): a letra provisória tem outra largura, e o Safari não manda
    o `loadingdone`;
  - o fio (`--cf-border-thin`) tem pixel inteiro: em lista comprida, a diferença para a proporção sai do recuo (ver `Table`).
- **Grade no celular**: o React Native não tem grid. `SimpleGrid` e `Grid` usam linha com quebra, células em
  porcentagem com meio espaço de recuo de cada lado e margem negativa na grade.
- **Cor por papel**: na web, `colorVar(papel)` monta a variável e só aceita papéis que existem nos tokens (o valor
  pode vir de JS sem tipo ou do servidor); qualquer outro vira o de reserva.
- **Tons**: Badge, ThemeIcon, Avatar, Alert, Indicator e Progress recebem `color` como tom (`gray`, `accent`, `up`,
  `down`, `warn`). O mapa tom → papéis (`tones`) fica nos tokens; na web vira `--tone-c`, `--tone-tint` e `--tone-fill`
  (`toneVars`), no celular as cores direto.
- **Cor do conteúdo (celular)**: o React Native não herda cor. `Button`, `ActionIcon` e `Toggle` publicam a cor do
  conteúdo em `ContentColor`; `Icon`, `Loader` e `Text` usam essa cor quando não recebem uma (é o `currentColor`
  da web).
- **Ícones**: o desenho (`icons`) fica nos tokens, como o resto da identidade. Na web o `Icon` é um `<svg>`; no
  celular, `SvgXml` com o mesmo texto (`iconSvg`).
- **Campos**: `InputWrapper` (rótulo, descrição, erro), `Input` (a caixa) e `InputBase` (os dois juntos, ligados por id e
  `aria-describedby`). Os outros campos são um `InputBase` com o seu comportamento. O padrão é o do mockup (fundo de
  campo, sem contorno); `variant="outline"` põe a borda, para campo sobre cartão.
- **Lint do celular**: o `native` usa `@countify-oficial/eslint-config/native`, sem as regras de acessibilidade do DOM
  (jsx-a11y); a acessibilidade do celular é conferida nos testes.
- **Movimento**: as durações vêm dos tokens; com "reduzir movimento" (`useReducedMotion`), viram 0 nas duas plataformas.

## Referência de estrutura

Os componentes e os tokens seguem as normas de acessibilidade (WAI-ARIA Authoring Practices e WCAG 2.2) e, onde elas não dizem, a estrutura do **Primer**, o design system do GitHub (constituição, regra 15; decisão do dono, 17/12/2026): a divisão dos componentes, as props e os tokens. Já era a referência de cantos e espaços desde 11/12/2026. A referência é só estudo (licença MIT): não se copia código dela, e os nomes são os nossos. Se a norma de acessibilidade e o Primer divergirem, vale a norma.
