# design-system

A fonte da verdade é a pasta [specs/](specs/project.md). Leia antes de escrever ou mover código; **é regra obrigatória**, e este arquivo não a repete.

1. [specs/constitution.md](specs/constitution.md): as regras curtas que valem sempre.
2. [specs/project.md](specs/project.md): o que o projeto é, os dados que ele guarda e as exceções.
3. Conforme a tarefa: [codigo.md](specs/codigo.md) (organização), [componentes.md](specs/componentes.md) (como criar e mudar), [`docs/TOKENS_COUNTIFY.md`](docs/TOKENS_COUNTIFY.md) (origem dos tokens), [security-status.md](specs/security-status.md) (OWASP ASVS 5.0, nível 2).
4. Componente ou pacote novo: spec em `specs/features/` a partir de [specs/templates/feature-spec.md](specs/templates/feature-spec.md).

O repositório é **público**: nada de segredo, dado de cliente, interno de outro projeto nem logo.

## Conferir antes de entregar

`pnpm check` (build, tipos, lint e testes) e, se mudou dependência, `pnpm audit`. Mudança que um app sente leva changeset.

## Ao entregar

Diga o que rodou e o resultado; os IDs do ASVS que a mudança tocou; e o que ficou pendente, com o motivo.
