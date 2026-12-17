# design-system — o projeto

| | |
|---|---|
| **Tipo** | Biblioteca de componentes da Countify para web (React), Electron e React Native, com a identidade visual e API próprias. Repositório **público**; os pacotes saem no GitHub Packages da organização; a documentação (Storybook) é pública no GitHub Pages. |
| **Padrão de segurança** | OWASP ASVS 5.0.0, **nível 2**, no que cabe a uma biblioteca: o que ela desenha na página, o que guarda no navegador, as dependências e a publicação. Situação em [security-status.md](security-status.md). |
| **Stack** | pnpm e Turborepo, TypeScript estrito, React 19, CSS Modules com as variáveis `--cf-*` dos tokens, React Native (Expo na demonstração), tsup, Vitest e Jest, Storybook, Changesets. |
| **Pacotes** | `tokens`, `hooks`, `provider`, `core`, `native` e as extensões (`notifications`, `modals`, `dates`, `charts`, `carousel`, `dropzone`, `spotlight`, `code-highlight`, `icons-tabler`); privados: `tsconfig`, `eslint-config`, `test-utils` e os apps `docs`, `desktop-demo`, `mobile-demo`. Detalhe em [codigo.md](codigo.md). |
| **Quem usa** | Os apps da Countify. A biblioteca não tem servidor, sessão, banco nem dado próprio: validação, permissão e regra de negócio são sempre do servidor do app. |
| **O que fica exposto** | [superficie-exposta.md](superficie-exposta.md). |

## Documentos desta base

| Arquivo | O que decide |
|---|---|
| [constitution.md](constitution.md) | Regras curtas que todo agente cumpre |
| [codigo.md](codigo.md) | Pacotes, build, tema, componentes, web e celular |
| [componentes.md](componentes.md) | Como criar e mudar um token ou um componente |
| [`docs/TOKENS_COUNTIFY.md`](../docs/TOKENS_COUNTIFY.md) e [`docs/MATRIZ_COMPONENTES.md`](../docs/MATRIZ_COMPONENTES.md) | Origem de cada token; componentes por plataforma. Ficam em `docs/` porque o código e o Storybook os leem de lá |
| [standards.md](standards.md) | Versão do ASVS, normas e prazos de correção de dependência |
| [security-status.md](security-status.md) | Cada requisito do ASVS: aplica, situação e onde |
| [superficie-exposta.md](superficie-exposta.md) | O que fica na internet e como se publica |
| [pendencias.md](pendencias.md) | O que ficou fora de um pedido |
| [decisions/](decisions/README.md) | As decisões caras de desfazer |
| [features/](features/README.md) | Uma spec por componente ou pacote novo, do [modelo](templates/feature-spec.md) |

## Dados (ASVS V14.1.1, V14.1.2)

A biblioteca não trata dado pessoal nem segredo. O que um componente mostra vem do app, e o app decide o que pode mostrar. O que ela guarda no navegador:

| Onde | O quê | Por quê |
|---|---|---|
| `localStorage`, chave escolhida pelo app | `"1"` | `Announcement` dispensado não volta (`packages/core/src/Announcement/Announcement.tsx`) |
| `localStorage`, chave escolhida pelo app | hora do último uso | `useIdle` soma a atividade de todas as janelas (`packages/hooks/src/useIdle.ts`) |

Regra: componente novo não guarda dado pessoal, token nem segredo no navegador; se precisar lembrar algo, guarda o mínimo e o app escolhe a chave.

## Onde o componente encosta na segurança do app

- **Texto:** sempre como texto do React. HTML só no `Icon`, com desenho fixo dos tokens ou do Tabler.
- **CSP:** sem script inline, `eval` nem `<style>` injetado; o estilo entra por propriedade do DOM. O app pode usar CSP sem `unsafe-inline` em script.
- **Campos:** `PasswordInput` mascarado, aceita colar e gerenciador de senhas, sem cortar nem limitar o tamanho; `OneTimeCodeInput` com `autocomplete="one-time-code"`.
- **Arquivos:** `Dropzone`, `FileInput` e `ImageInput` conferem tipo e tamanho só para ajudar a pessoa; o servidor do app valida de novo.
- **Links:** os componentes não montam URL; o `href` vem do app.

## Exceções à base

Nenhuma. Exceção nova entra aqui com requisito, justificativa, mitigação e gatilho de revisão, e o trecho do código leva `// EXCEÇÃO-PADRÃO: <ID> — <motivo>` apontando para cá.

## Decisões de 17/12/2026 que valem aqui

6. Prazos para dependência vulnerável: crítica 2 dias, alta 7, média 30, baixa 90 ([standards.md](standards.md)).
7. Repositório público: as specs ficam aqui, mas o detalhe de lacuna aberta fica fora até a correção.
8. `ARQUITETURA.md` virou [codigo.md](codigo.md) e `CONTRIBUINDO.md` virou [componentes.md](componentes.md); os tokens e a matriz ficaram em `docs/`.
9. Exceção se justifica aqui.
10. Spec só para o que é novo (`features/`).
