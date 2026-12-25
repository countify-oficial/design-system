# Normas externas

O que vale para o design-system além do ASVS.

## Versão do ASVS

| Versão em uso | Última conferência | Mais nova publicada na conferência |
|---|---|---|
| 5.0.0 (30/05/2025) | 25/12/2026 | 5.0.0 |

Como conferir (regra 10 da [constituição](constitution.md)): olhar os lançamentos em https://github.com/OWASP/ASVS/releases, ou rodar

```sh
gh api repos/OWASP/ASVS/releases --jq '[.[]|select(.tag_name|test("^v[0-9]"))][0].tag_name'
```

O lançamento chamado `latest` ("Bleeding Edge") é o rascunho em andamento, não versão: não se adota. Depois de conferir, atualiza-se a linha da tabela, mesmo que nada tenha mudado.

## Normas

| Norma | Exige aqui | Onde |
|---|---|---|
| WCAG 2.2, nível AA | Contraste, foco, teclado, nomes acessíveis | Teste do axe em cada componente; contraste conferido no pacote de tokens ([componentes.md](componentes.md)) |
| WAI-ARIA Authoring Practices | Papel e teclado de cada padrão (menu, abas, combobox, diálogo) | Componentes e testes |
| CSP Nível 3 (W3C) | Componentes que funcionam sem script inline nem `eval` | [constitution.md](constitution.md), regra 7 |
| Licenças | MIT no repositório; código de terceiros com a licença anotada; os resumos do ASVS em CC BY-SA 4.0 | `LICENSE`, `THIRD-PARTY-LICENSES.md`, rodapé de [security-status.md](security-status.md) |

## Prazo para corrigir dependência vulnerável (ASVS V15.1.1)

Vale para toda dependência, inclusive as de desenvolvimento e dos apps de demonstração. Contado da publicação do alerta (`pnpm audit`), pela severidade do próprio alerta. Decisão do dono, 17/12/2026; vale igual nos outros projetos da Countify.

| Severidade | Prazo |
|---|---|
| Crítica | 2 dias |
| Alta | 7 dias |
| Média | 30 dias |
| Baixa | 90 dias |

Sem correção no prazo: exceção em [project.md](project.md) com o motivo e a mitigação. Atualização comum de biblioteca, sem alerta: a cada trimestre.
