# Countify Design System

Componentes, tokens e regras de interface da Countify para **React na web**, **Electron** e **React Native**, com os
mesmos nomes e as mesmas props nas três plataformas.

**[Documentação](https://countify-oficial.github.io/design-system/)** ·
[Componentes](https://countify-oficial.github.io/design-system/?path=/docs/componentes--docs) ·
[Guia de botões](https://countify-oficial.github.io/design-system/?path=/docs/botões-guia-de-uso--docs) ·
[Por plataforma](docs/MATRIZ_COMPONENTES.md) ·
[Mudanças](packages/core/CHANGELOG.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/imagens/painel-escuro.png">
  <img alt="Painel de uma loja feito com os componentes: cartões de indicadores, gráfico de entradas por hora, meta do mês e mapa de horários" src="docs/imagens/painel-claro.png">
</picture>

## O que tem

- **Componentes de aplicação**: tabelas, formulários, filtros, navegação, janelas, avisos, datas e gráficos.
- **Modo claro e escuro**: segue o sistema ou fica fixo, sem CSS a mais no app.
- **Acessibilidade**: teclado, foco e leitor de tela, com testes automáticos (axe) nos componentes da web.
- **Em português**: textos, números, dinheiro e datas em pt-BR, que o app pode trocar.
- **Tokens**: cores, letra, espaços, cantos e sombras em TypeScript, em variáveis CSS e no formato do React Native.

## Instalar

Os pacotes ficam no GitHub Packages. São públicos, mas o GitHub pede um token também para instalar.

1. Crie um token clássico em **GitHub → Settings → Developer settings → Personal access tokens**, com o escopo
   `read:packages`, e grave no `~/.npmrc` da sua máquina, nunca no repositório:

   ```ini
   //npm.pkg.github.com/:_authToken=SEU_TOKEN
   ```

2. No projeto, crie um `.npmrc` na raiz:

   ```ini
   @countify-oficial:registry=https://npm.pkg.github.com
   ```

3. Instale (o projeto precisa ter o React 19.2 ou mais novo):

   ```bash
   pnpm add @countify-oficial/core @countify-oficial/provider @countify-oficial/tokens
   ```

## Usar na web e no Electron

Carregue os estilos uma vez, na entrada do app, e envolva o app no `CountifyProvider`:

```tsx
import "@countify-oficial/tokens/fonts.css"; // a Roboto do pacote, sem internet
import "@countify-oficial/tokens/tokens.css";
import "@countify-oficial/core/styles.css";
import { Button, Group, TextInput } from "@countify-oficial/core";
import { CountifyProvider } from "@countify-oficial/provider";
import { createRoot } from "react-dom/client";

createRoot(document.getElementById("root")!).render(
  <CountifyProvider defaultColorScheme="auto">
    <TextInput label="Nome da loja" />
    <Group justify="flex-end" gap="sm">
      <Button variant="outline">Cancelar</Button>
      <Button>Salvar</Button>
    </Group>
  </CountifyProvider>,
);
```

Cada extensão tem o próprio CSS: com `@countify-oficial/dates`, importe também `@countify-oficial/dates/styles.css`.

## Usar no React Native

Troque o `core` pelo `native`. O provider e os tokens são os mesmos pacotes: o Metro escolhe a versão nativa sozinho.

```bash
pnpm add @countify-oficial/native @countify-oficial/provider @countify-oficial/tokens
npx expo install react-native-svg expo-clipboard
```

```tsx
import { Button, Text } from "@countify-oficial/native";
```

Pede o React Native 0.79 ou mais novo. O npm não avisa se faltar o `expo-clipboard`: ele fica só em
`peerDependenciesMeta` ([por quê](specs/desenvolvimento.md#dependências-e-por-quê)). A letra Roboto vem do
`@expo-google-fonts/roboto`.

## Pacotes

| Pacote | Para quê | Web e Electron | React Native |
|---|---|:-:|:-:|
| `core` | os componentes da web | ✓ | |
| `native` | os mesmos componentes, no celular | | ✓ |
| `provider` | tema, modo claro e escuro, textos e formatação | ✓ | ✓ |
| `tokens` | cores, letra, espaços, cantos e sombras | ✓ | ✓ |
| `hooks` | `useDisclosure`, `useDebounce`, `useMediaQuery` e outros | ✓ | ✓ |
| `dates` | calendários e campos de data e hora | ✓ | ✓ |
| `charts` | gráficos em SVG, sem biblioteca de terceiros | ✓ | ✓ |
| `notifications` | avisos rápidos, de qualquer lugar do app | ✓ | ✓ |
| `modals` | janelas abertas por função | ✓ | ✓ |
| `carousel` | cartões que rolam com encaixe | ✓ | ✓ |
| `code-highlight` | bloco de código com realce | ✓ | ✓ |
| `icons-tabler` | os ícones do Tabler, para o `Icon` | ✓ | ✓ |
| `dropzone` | soltar arquivos na tela | ✓ | |
| `spotlight` | busca rápida com Ctrl+K ou ⌘K | ✓ | |

Todos levam o escopo `@countify-oficial/`. O que muda de uma plataforma para outra, componente por componente, está na
[matriz](docs/MATRIZ_COMPONENTES.md).

## Personalizar

O tema troca o padrão de qualquer componente no app inteiro:

```tsx
import { CountifyProvider, createTheme } from "@countify-oficial/provider";

const theme = createTheme({ components: { Button: { defaultProps: { size: "sm" } } } });

<CountifyProvider theme={theme}>…</CountifyProvider>;
```

- **Num componente só**: `size` (`xs` a `xl`), `color`, `component` (troca o elemento) e, na web, `className`, `style`,
  `classNames` e `styles` por parte.
- **Por tamanho de tela**: `cols={{ base: 1, sm: 2, lg: 4 }}`, com `sm` a partir de 768 e `lg` a partir de 1280.
- **Modo**: `useCountifyTheme()` devolve `colorScheme` e `setColorScheme`.
- **Textos e formato**: `messages={{ close: "Close" }}` e `locale` (padrão `pt-BR`) no provider.
- **O dia de hoje**: vem do relógio do aparelho; para usar o do servidor, `today="2026-12-24"` no provider.

## Ícones

```tsx
<Icon name="search" />                // desenho da Countify
<Icon name="home" />                  // os outros nomes vêm do Tabler
<Icon name="home" variant="filled" /> // versão cheia do Tabler
```

Na web, cada ícone do Tabler só é baixado quando aparece.

## Desenvolver

Precisa do Node 24.11 ou mais novo.

```bash
corepack enable pnpm   # uma vez por máquina
pnpm install
pnpm check             # build, tipos, lint e testes de todos os pacotes
pnpm --filter @countify-oficial/docs dev   # Storybook em http://localhost:6006
```

| Para | Leia |
|---|---|
| criar ou mudar um componente ou um token | [specs/componentes.md](specs/componentes.md) |
| entender a organização do código | [specs/codigo.md](specs/codigo.md) |
| abrir os apps de demonstração, publicar e ver o motivo de cada dependência | [specs/desenvolvimento.md](specs/desenvolvimento.md) |
| saber de onde vem cada token | [docs/TOKENS_COUNTIFY.md](docs/TOKENS_COUNTIFY.md) |
| conhecer as regras do projeto e a segurança (OWASP ASVS) | [specs/project.md](specs/project.md) |

## Licença

[MIT](LICENSE). Os ícones do Tabler também são MIT, Copyright (c) 2020-2026 Paweł Kuna: veja
[THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
