# Superfície exposta

O que este projeto deixa na internet e como chega lá. Mudou a publicação, muda aqui no mesmo commit.

| O quê | Onde | Quem vê | Como se publica |
|---|---|---|---|
| Código-fonte | repositório público no GitHub | todos | merge na `main` |
| Documentação (Storybook) | GitHub Pages, só HTTPS | todos | `.github/workflows/docs.yml` a cada merge na `main`; publica só `apps/docs/dist` |
| Pacotes `@countify-oficial/*` | GitHub Packages da organização | quem tem acesso à organização | `pnpm release` (Changesets): build, tipos, lint e testes antes de publicar; cada pacote leva só o `dist` |

Os componentes não falam com a rede: sem telemetria, sem CDN, sem chamada a servidor.

## Se algo der errado

- **Segredo no repositório:** revogar na hora, depois tirar do histórico; o repositório é público e já foi copiado.
- **Pacote publicado com problema:** publicar versão de correção e marcar a anterior como obsoleta (`npm deprecate`); avisar os apps que usam.
- **Vulnerabilidade relatada:** tratar em privado (aviso de segurança do GitHub) até a correção, pelo prazo de [standards.md](standards.md).
