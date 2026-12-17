# Constituição

Regras curtas para qualquer pessoa ou agente de IA que mexa neste repositório. Cada uma se confere olhando o código, o teste ou a entrega. O detalhe está nos documentos de [project.md](project.md).

## Segurança

1. **Texto é texto.** Componente mostra o que recebe pelo React, nunca como HTML. HTML direto só com conteúdo fixo do próprio projeto (o desenho do `Icon`), com comentário dizendo por quê (ASVS V3.2.2, V1.2.1).
2. **Nenhum segredo no repositório**, que é público: nem token, nem chave, nem senha, nem dado de cliente nas histórias e nos testes. O token de publicação fica fora do git (ASVS V13.3.1).
3. **O componente ajuda, o servidor decide.** Conferência de campo, tipo e tamanho de arquivo existem para a pessoa; o app valida de novo no servidor. A documentação do componente diz isso quando ele parece validar.
4. **Todo componente ou pacote novo tem spec em `specs/features/`** feita do [modelo](templates/feature-spec.md), com a seção "Requisitos ASVS atendidos" preenchida com IDs reais do ASVS 5.0. ID que não se tem certeza se marca **verificar**; não se inventa.
5. **Pronto** é cumprir os critérios da spec e passar no `pnpm check` (build, tipos, lint e testes, com o axe).
6. **Dependência nova passa por auditoria** antes de entrar: `pnpm audit` sem alerta novo, licença compatível com a MIT (anotada em `THIRD-PARTY-LICENSES.md` quando o código vai junto). Vulnerabilidade aberta se corrige no prazo de [standards.md](standards.md).
7. **Sem `eval`, `new Function`, script inline nem `<style>` injetado**, para o app poder usar CSP estrita.
8. **Nada guardado no navegador** além do mínimo de que o componente precisa, sem dado pessoal nem token ([project.md](project.md), "Dados").
9. **Exceção à base só com justificativa registrada em [project.md](project.md)** e o comentário `// EXCEÇÃO-PADRÃO: <ID> — <motivo>` no trecho.

## Versão do ASVS

10. **A base acompanha o ASVS mais novo.** A cada spec nova, a cada atualização de [security-status.md](security-status.md) e, no mínimo, uma vez por mês, confere-se se a OWASP publicou versão nova do ASVS, inclusive de correção, como manda [standards.md](standards.md), seção "Versão do ASVS". Saiu versão nova: avisa-se o dono e atualiza-se num commit só o diagnóstico, as specs, o modelo e a data.

## Código e identidade

11. Valor visual só nos tokens, com origem; componente completo com tudo o que [componentes.md](componentes.md) pede.
12. O repositório é público: nada de interno de outros projetos nem logo (cada app guarda o seu).
13. Regra que parecer errada não se ignora: propõe-se a mudança no documento. Pedido que conflite com esta base é avisado **antes** de codificar.

## Divisão do código

14. **O código se divide por função desde o começo, não por tamanho.** Cada componente tem a sua pasta (`src/<Componente>/`), com o seu estilo, a sua história e o seu teste; componente que faz duas coisas vira dois, e a peça que dois usam mora num só e o outro importa. O limite (600 linhas é sinal; 800, o teto por arquivo sem contar os testes; 80, o teto por função) só avisa que a divisão falhou: não se divide só para encurtar nem se junta para economizar arquivo. Confere-se: na revisão, cada arquivo trata de uma função só, e o nome dele diz qual.

15. **Norma e referência.** O código de cada assunto se divide pelas partes da norma oficial dele e, onde a norma não diz, pela estrutura de uma referência consagrada: aqui, o Primer do GitHub ([codigo.md](codigo.md), "Referência de estrutura"; decisão do dono, 17/12/2026). A referência é só estudo: não se copia código dela, respeita-se a licença, e os nomes são os nossos, em português. Se a norma e a referência divergirem, vale a norma. Confere-se: na revisão, a pasta nova diz qual parte da norma ou da referência segue.

## Quem decide

[codigo.md](codigo.md) e [componentes.md](componentes.md) decidem organização e como se faz; [`docs/TOKENS_COUNTIFY.md`](../docs/TOKENS_COUNTIFY.md), a identidade; o ASVS decide o que é exigido de segurança, salvo exceção de [project.md](project.md). Persistindo a dúvida, pergunte ao dono.
