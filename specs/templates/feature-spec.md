# <Nome do componente ou pacote>

Copie para `specs/features/NNNN-<nome>.md`. O que já existe não ganha spec; só o novo (decisão de 17/12/2026).

- **Status:** rascunho | aprovada | feita
- **Pedido por:** <quem e quando>
- **Pacote:** <core, native, extensão>

## O que é

Uma frase sobre o que o componente resolve para quem monta a tela.

## API

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|

## Plataformas

Web, Electron e celular: ok, adaptado ou N/A, com o motivo (vai para a [`MATRIZ_COMPONENTES.md`](../../docs/MATRIZ_COMPONENTES.md)).

## Requisitos ASVS atendidos

Obrigatória. Antes de preencher, confira se saiu versão nova do ASVS ([standards.md](../standards.md), seção "Versão do ASVS"). Só IDs do ASVS 5.0.0 conferidos no texto oficial; sem certeza, escreva **verificar** ao lado. Se algum não se cumpre, a exceção vai para [project.md](../project.md) antes do merge. Num componente, os que mais aparecem: V3.2.2 (texto mostrado como texto), V1.3.4 e V1.3.5 (SVG, CSS ou Markdown de fora), V14.3.3 (nada sensível no navegador), V6.2.6 a V6.2.9 (campo de senha).

| ID ASVS | Como o componente cumpre | Teste que prova |
|---|---|---|

## Critérios para dar como pronto

- [ ] Tudo o que [componentes.md](../componentes.md) pede (implementação, tipos comentados, CSS só com tokens, testes com o axe, história, matriz).
- [ ] Texto de fora mostrado como texto; nenhum HTML montado com ele.
- [ ] Sem `eval`, script inline nem `<style>` injetado.
- [ ] Nada guardado no navegador além do descrito em [project.md](../project.md), "Dados".
- [ ] Se parece validar (campo, arquivo), a documentação diz que o servidor do app valida de novo.
- [ ] Dependência nova auditada ([constitution.md](../constitution.md), regra 6).
- [ ] `pnpm check` passando e changeset escrito.

## Fora do escopo

O que ficou de fora e por quê.
