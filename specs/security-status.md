# Situação de segurança (OWASP ASVS 5.0.0)

O design-system mira o **nível 2** do ASVS 5.0.0 no que cabe a uma biblioteca de componentes: o que ela desenha na página, o que guarda no navegador, as dependências e a publicação. Esta página diz, requisito por requisito, se ele se aplica, se o projeto o cumpre e onde.

- **Versão:** antes de atualizar esta página, confere-se se saiu ASVS novo (regra 10 da [constituição](constitution.md); data da última conferência em [standards.md](standards.md)).
- **Situação:** atende · parcial · não atende · não verificado. Requisito que não se aplica traz o motivo e "—".
- **Aplica?** "não" quer dizer que a biblioteca não tem aquilo (servidor, sessão, banco, cookie); "não aqui", que quem cumpre é o app que usa os componentes ou a plataforma que serve a documentação (GitHub Pages).
- **Repositório público:** lacuna aberta aparece aqui só como "parcial, em correção"; o detalhe fica fora do repositório até a correção (decisão de 17/12/2026). Corrigida, a linha passa a dizer onde e como.
- **Verificar:** onde o texto do ASVS ou o ambiente deixa dúvida, a linha diz **verificar**. Nenhum ID foi tirado de memória: todos vêm do texto oficial 5.0.0.
- **Quando atualizar:** a cada componente ou pacote novo (a spec dele cita os IDs), a cada mudança na publicação e a cada correção, no mesmo commit.

## Resumo

253 requisitos de nível 1 e 2 do ASVS 5.0.0 conferidos no código em 17/12/2026, ramo `specs` sobre `tabela-vira-lista` em `823f9bd`.

| Situação | Quantos |
|---|---|
| atende | 27 |
| parcial | 4 |
| não atende | 0 |
| não verificado | 1 |
| cumprido pelo app ou pela plataforma | 29 |
| não se aplica | 192 |

## Lacunas

Os requisitos em "parcial" estão em correção; o detalhe e a prioridade ficam fora deste repositório público até a correção. Nenhum deles está no código dos componentes publicados.

## Requisitos de nível 1 e 2

Caminhos relativos à raiz do repositório.

### V1 Encoding and Sanitization

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V1.1.1 | 2 | Decodificar a entrada uma vez só, antes de validar | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.1.2 | 2 | Codificar a saída no último passo, para o interpretador de destino | sim | atende | o React codifica texto e atributo na hora de desenhar; nenhum componente monta HTML em texto |
| V1.2.1 | 1 | Codificação de saída certa para o contexto (HTTP, XML) | sim | atende | texto e atributos passam pelo React, que escapa; a exceção é o `Icon` (V3.2.2) |
| V1.2.2 | 1 | URL montada com dado externo codificada; só protocolos seguros | não aqui — os componentes não montam URL: `Anchor`, `NavLink` e `Breadcrumbs` repassam o `href` que o app dá | — | — |
| V1.2.3 | 1 | JSON e JavaScript montados com escape | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.2.4 | 1 | Consulta parametrizada contra injeção de SQL | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.2.5 | 1 | Comando do sistema operacional sem injeção | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.2.6 | 2 | Injeção LDAP | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.2.7 | 2 | Injeção XPath | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.2.8 | 2 | LaTeX seguro | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.2.9 | 2 | Escape em expressão regular | sim | atende | texto de fora vira expressão regular só escapado: busca do `highlighter` (`packages/provider/src/format.ts:66-67`) e separadores do `TagsInput` (`packages/core/src/TagsInput/TagsInput.tsx:112`). O `NumberInput` monta a expressão com o separador decimal que o app escolhe (`packages/core/src/NumberInput/NumberInput.tsx:57`), não com texto da pessoa |
| V1.3.1 | 1 | HTML de editor WYSIWYG sanitizado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.3.2 | 1 | Sem eval nem execução dinâmica | sim | atende | nenhum `eval` nem `new Function` nos pacotes |
| V1.3.3 | 2 | Dado para contexto perigoso só com caracteres seguros e tamanho cortado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.3.4 | 2 | SVG do usuário sanitizado | sim | atende | o `Icon` só desenha os SVGs dos tokens e do Tabler, conferidos no build (`packages/icons-tabler/scripts/svg.mjs`); o `ImageInput` aceita só JPEG, PNG e WebP por padrão (`packages/core/src/ImageInput/ImageInput.tsx:70`) |
| V1.3.5 | 2 | Markdown, CSS, XSL do usuário sanitizados | sim | atende | cor vinda do app ou do servidor só vira variável CSS se for um papel dos tokens (`colorVar`); estilo entra por propriedade do DOM, nunca por texto de CSS |
| V1.3.6 | 2 | Proteção contra SSRF | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.3.7 | 2 | Injeção de modelo (template) | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.3.8 | 2 | Injeção JNDI | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.3.9 | 2 | Injeção em memcache | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.3.10 | 2 | Format string | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.3.11 | 2 | Injeção SMTP/IMAP | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.4.1 | 2 | Memória segura contra estouro de buffer | não — TypeScript, com memória gerida pelo motor de JavaScript | — | — |
| V1.4.2 | 2 | Validação de faixa contra estouro de inteiro | não — TypeScript, com memória gerida pelo motor de JavaScript | — | — |
| V1.4.3 | 2 | Memória liberada, sem ponteiro solto | não — TypeScript, com memória gerida pelo motor de JavaScript | — | — |
| V1.5.1 | 1 | Leitor de XML sem entidade externa (XXE) | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V1.5.2 | 2 | Desserialização segura de dado não confiável | sim | atende | o `JsonInput` só usa `JSON.parse` e `JSON.stringify` (`packages/core/src/JsonInput/JsonInput.tsx:30`) |

### V2 Validation and Business Logic

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V2.1.1 | 1 | Documentação das regras de validação de entrada | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.1.2 | 2 | Documentação da coerência entre campos combinados | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.1.3 | 2 | Limites de negócio documentados, por usuário e no total | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.2.1 | 1 | Entrada validada contra o esperado (lista, padrão, faixa) | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.2.2 | 1 | Validação numa camada de serviço confiável | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.2.3 | 2 | Combinações de campos coerentes | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.3.1 | 1 | Fluxo de negócio na ordem certa, sem pular passo | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.3.2 | 2 | Limites de negócio aplicados como documentados | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.3.3 | 2 | Transação: a operação toda ou nada | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.3.4 | 2 | Trava contra uso duplo de recurso limitado | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |
| V2.4.1 | 2 | Controle contra automação e excesso de chamadas | não aqui — validação, regra e limite de negócio são do servidor do app; o componente só ajuda a pessoa (constituição, regra 3) | — | — |

### V3 Web Frontend Security

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V3.2.1 | 1 | Impedir que o navegador mostre a resposta em contexto errado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V3.2.2 | 1 | Texto mostrado com função segura (textContent) | sim | atende | texto sempre como texto do React; o único `dangerouslySetInnerHTML` é o do `Icon`, com desenho fixo dos tokens ou do Tabler, nunca texto da pessoa (`packages/core/src/Icon/Icon.tsx:87-88`); o `CodeHighlight` monta `<span>` com o texto (`packages/code-highlight/src/CodeHighlight.tsx:57-60`) |
| V3.3.1 | 1 | Cookie com Secure e prefixo | não — os componentes não criam nem leem cookie | — | — |
| V3.3.2 | 2 | Cookie com SameSite | não — os componentes não criam nem leem cookie | — | — |
| V3.3.3 | 2 | Cookie com prefixo __Host- | não — os componentes não criam nem leem cookie | — | — |
| V3.3.4 | 2 | Cookie de sessão HttpOnly | não — os componentes não criam nem leem cookie | — | — |
| V3.4.1 | 1 | HSTS de pelo menos 1 ano, com subdomínios | sim | não verificado | o Storybook é servido só em HTTPS pelo GitHub Pages (`https_enforced`); o HSTS é o do `github.io`. **Verificar** se o domínio está na lista de pré-carga do HSTS |
| V3.4.2 | 1 | CORS com origem fixa ou lista | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V3.4.3 | 2 | CSP com object-src 'none' e base-uri 'none' | sim | atende | os componentes não usam script inline, `eval` nem `<style>` injetado: funcionam sob a CSP do app com `object-src 'none'` e `base-uri 'none'` e sem `unsafe-inline` em script. O Electron de demonstração tem os dois (`apps/desktop-demo/src/renderer/index.html:7`) |
| V3.4.4 | 2 | X-Content-Type-Options: nosniff | não aqui — o Storybook é estático no GitHub Pages, que não deixa configurar cabeçalho; é público e não tem dado nem sessão | — | — |
| V3.4.5 | 2 | Referrer-Policy | não aqui — o Storybook é estático no GitHub Pages, que não deixa configurar cabeçalho; é público e não tem dado nem sessão | — | — |
| V3.4.6 | 2 | CSP frame-ancestors | não aqui — o Storybook é estático no GitHub Pages, que não deixa configurar cabeçalho; é público e não tem dado nem sessão | — | — |
| V3.5.1 | 1 | Defesa contra CSRF sem depender do preflight | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V3.5.2 | 1 | Funcionalidade sensível não chamável sem preflight | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V3.5.3 | 1 | Operação sensível só com POST, PUT, PATCH ou DELETE | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V3.5.4 | 2 | Aplicações separadas em nomes de host diferentes | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V3.5.5 | 2 | postMessage só de origem confiável | não — nenhum componente usa `postMessage` nem ouve `message` | — | — |
| V3.7.1 | 2 | Só tecnologia de cliente suportada | sim | atende | React 19 e navegadores atuais; nenhum plugin nem tecnologia de cliente descontinuada. O Electron de demonstração roda isolado, sem Node e em sandbox (`apps/desktop-demo/src/main/window.ts:13`), e nega janela nova e navegação para fora (`apps/desktop-demo/src/main/index.ts:44-50`) |
| V3.7.2 | 2 | Redirecionamento só para lista de destinos | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V4 API and Web Service

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V4.1.1 | 1 | Content-Type com charset em toda resposta com corpo | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.1.2 | 2 | Só a página de usuário redireciona HTTP para HTTPS; a API não | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.1.3 | 2 | Cabeçalho de intermediário não pode ser forjado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.2.1 | 2 | Limites da mensagem HTTP sem contrabando (smuggling) | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.3.1 | 2 | Limite de custo de consulta GraphQL | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.3.2 | 2 | Introspecção GraphQL desligada | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.4.1 | 1 | WebSocket só sobre TLS | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.4.2 | 2 | Origin conferido no aperto de mão WebSocket | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.4.3 | 2 | Token próprio de sessão WebSocket | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V4.4.4 | 2 | Token WebSocket obtido por sessão HTTPS autenticada | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V5 File Handling

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V5.1.1 | 2 | Documentação dos tipos, extensões e tamanho de cada envio de arquivo | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |
| V5.2.1 | 1 | Só arquivo de tamanho que se processa sem perda de desempenho | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |
| V5.2.2 | 1 | Extensão e conteúdo do arquivo conferidos | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |
| V5.2.3 | 2 | Arquivo compactado conferido antes de descompactar | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |
| V5.3.1 | 1 | Arquivo enviado não é executado no servidor | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |
| V5.3.2 | 1 | Caminho de arquivo nunca do nome enviado | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |
| V5.4.1 | 2 | Nome do arquivo na resposta em Content-Disposition | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |
| V5.4.2 | 2 | Nome de arquivo servido codificado (RFC 6266) | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |
| V5.4.3 | 2 | Arquivo de fonte não confiável passado em antivírus | não aqui — Dropzone, FileInput e ImageInput conferem tipo e tamanho só para ajudar a pessoa; quem valida o arquivo é o servidor do app | — | — |

### V6 Authentication

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V6.1.1 | 1 | Documentação das defesas contra força bruta e credential stuffing | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.1.2 | 2 | Lista de palavras proibidas em senha | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.1.3 | 2 | Todos os caminhos de autenticação documentados | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.2.1 | 1 | Senha com pelo menos 8 caracteres | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.2.2 | 1 | Usuário pode trocar a senha | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.2.3 | 1 | Troca de senha pede a atual | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.2.4 | 1 | Senha conferida contra as 3000 mais comuns | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.2.5 | 1 | Sem regra de composição de senha | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.2.6 | 1 | Campo de senha mascarado | sim | atende | `PasswordInput` com `type="password"` (web) e `secureTextEntry` (celular); mostrar é opção da pessoa (`packages/core/src/PasswordInput/PasswordInput.tsx:29`) |
| V6.2.7 | 1 | Colar e gerenciador de senhas permitidos | sim | atende | o `PasswordInput` não bloqueia colar e traz `autoComplete` que o app pode trocar (`current-password` ou `new-password`) para o gerenciador de senhas (`PasswordInput.tsx:25-26`); o `OneTimeCodeInput` usa `autoComplete="one-time-code"` |
| V6.2.8 | 1 | Senha conferida exatamente como digitada | sim | atende | o `PasswordInput` entrega o valor como foi digitado, sem cortar espaços nem trocar letras |
| V6.2.9 | 2 | Senha de 64 caracteres permitida | sim | atende | o `PasswordInput` não impõe tamanho máximo; o limite é do app |
| V6.2.10 | 2 | Sem troca periódica obrigatória | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.2.11 | 2 | Lista de palavras do contexto aplicada | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.2.12 | 2 | Senha conferida contra vazadas | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.3.1 | 1 | Defesas contra força bruta implementadas como documentado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.3.2 | 1 | Sem conta padrão (root, admin, sa) | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.3.3 | 2 | Múltiplo fator para acessar a aplicação | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.3.4 | 2 | Nenhum caminho de autenticação não documentado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.4.1 | 1 | Senha inicial ou código de ativação aleatório e de vida curta | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.4.2 | 1 | Sem dica de senha nem pergunta secreta | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.4.3 | 2 | Recuperação de senha segura | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.4.4 | 2 | Perda do segundo fator com nova prova de identidade | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.5.1 | 2 | Código de uso único usado uma vez | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.5.2 | 2 | Segredo de consulta com menos de 112 bits guardado com hash lento | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.5.3 | 2 | Código e semente de TOTP de gerador criptográfico | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.5.4 | 2 | Código fora de banda com 20 bits ou mais | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.5.5 | 2 | Vida definida para código fora de banda e TOTP | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.6.1 | 2 | OTP por SMS ou telefone só com número validado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.6.2 | 2 | Código fora de banda preso ao pedido de origem | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.6.3 | 2 | Código fora de banda com limite de tentativas | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.8.1 | 2 | Identidade não falsificável por outro provedor | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.8.2 | 2 | Assinatura da asserção de autenticação conferida | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.8.3 | 2 | Asserção SAML usada uma vez | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V6.8.4 | 2 | Força da autenticação conferida pelo que o provedor devolve | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V7 Session Management

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V7.1.1 | 2 | Prazos de inatividade e absoluto da sessão documentados | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.1.2 | 2 | Sessões simultâneas por conta documentadas | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.1.3 | 2 | Sessão federada (SSO) documentada | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.2.1 | 1 | Token de sessão conferido no servidor | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.2.2 | 1 | Token de sessão dinâmico, não segredo estático | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.2.3 | 1 | Token de referência com 128 bits | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.2.4 | 1 | Token novo a cada autenticação | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.3.1 | 2 | Prazo de inatividade aplicado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.3.2 | 2 | Prazo absoluto aplicado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.4.1 | 1 | Sessão encerrada não volta a valer | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.4.2 | 1 | Conta desativada encerra as sessões | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.4.3 | 2 | Opção de encerrar as outras sessões após troca de fator | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.4.4 | 2 | Saída visível em toda página autenticada | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.4.5 | 2 | Administrador encerra sessões | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.5.1 | 2 | Nova autenticação antes de mudar dado de conta | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.5.2 | 2 | Usuário vê e encerra suas sessões | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.6.1 | 2 | Sessão entre provedor e aplicação como documentado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V7.6.2 | 2 | Sessão só com ação do usuário | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V8 Authorization

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V8.1.1 | 1 | Documentação das regras de acesso por função e por dado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V8.1.2 | 2 | Documentação do acesso por campo | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V8.2.1 | 1 | Acesso por função só com permissão explícita | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V8.2.2 | 1 | Acesso por dado só com permissão (IDOR, BOLA) | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V8.2.3 | 2 | Acesso por campo (BOPLA) | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V8.3.1 | 1 | Autorização numa camada confiável | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V8.4.1 | 2 | Controle entre tenants | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V9 Self-contained Tokens

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V9.1.1 | 1 | Token autocontido conferido pela assinatura ou MAC | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V9.1.2 | 1 | Algoritmos do token em lista fechada | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V9.1.3 | 1 | Chave de verificação de fonte confiável | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V9.2.1 | 1 | Prazo de validade do token conferido | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V9.2.2 | 2 | Tipo e finalidade do token conferidos | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V9.2.3 | 2 | Audiência do token conferida | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V9.2.4 | 2 | Audiência restrita quando a mesma chave emite para vários | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V10 OAuth and OIDC

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V10.1.1 | 2 | Token só para o componente que precisa | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.1.2 | 2 | Cliente só aceita valor do fluxo que ele iniciou | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.2.1 | 2 | Cliente OAuth protegido contra CSRF (PKCE ou state) | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.2.2 | 2 | Defesa contra mistura de servidores de autorização | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.3.1 | 2 | Servidor de recurso confere a audiência | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.3.2 | 2 | Decisão pelas declarações delegadas do token | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.3.3 | 2 | Usuário identificado por iss e sub | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.3.4 | 2 | Força e recência da autenticação conferidas | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.1 | 1 | URIs de retorno em lista exata | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.2 | 1 | Código de autorização usado uma vez | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.3 | 1 | Código de autorização de vida curta | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.4 | 1 | Só os grants necessários; sem implicit e password | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.5 | 1 | Proteção contra reuso de refresh token | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.6 | 2 | PKCE obrigatório | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.7 | 2 | Registro dinâmico de cliente controlado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.8 | 2 | Refresh token com expiração absoluta | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.9 | 2 | Revogação de tokens pelo usuário | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.10 | 2 | Cliente confidencial autenticado no canal de fundo | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.4.11 | 2 | Só os escopos necessários | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.5.1 | 2 | Proteção contra repetição do ID Token (nonce) | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.5.2 | 2 | Usuário identificado pelo sub | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.5.3 | 2 | Metadados do emissor conferidos | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.5.4 | 2 | Audiência do ID Token conferida | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.5.5 | 2 | Logout por canal de fundo protegido | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.6.1 | 2 | Response mode permitido | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.6.2 | 2 | Proteção contra logout forçado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.7.1 | 2 | Consentimento a cada autorização | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.7.2 | 2 | Consentimento com informação clara | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V10.7.3 | 2 | Usuário revê e revoga consentimentos | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V11 Cryptography

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V11.1.1 | 2 | Política de gestão de chaves e ciclo de vida (NIST SP 800-57) | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.1.2 | 2 | Inventário criptográfico mantido | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.2.1 | 2 | Implementações criptográficas validadas pela indústria | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.2.2 | 2 | Agilidade criptográfica: trocar algoritmo, chave e recifrar | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.2.3 | 2 | Mínimo de 128 bits de segurança | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.3.1 | 1 | Sem modo ECB nem preenchimento fraco (PKCS#1 v1.5) | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.3.2 | 1 | Só cifras e modos aprovados (AES-GCM) | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.3.3 | 2 | Dado cifrado protegido contra alteração (cifra autenticada) | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.4.1 | 1 | Só funções de hash aprovadas para assinatura, HMAC e KDF | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.4.2 | 2 | Senha guardada com função lenta de derivação | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.4.3 | 2 | Hash de assinatura resistente a colisão, 256 bits | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.4.4 | 2 | Chave derivada de senha com KDF e esticamento | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.5.1 | 2 | Aleatório não adivinhável de gerador seguro, 128 bits | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |
| V11.6.1 | 2 | Algoritmos aprovados para gerar chave e para assinar | não — os componentes não usam criptografia nem valor aleatório para segurança (o `useId` só liga rótulo e campo) | — | — |

### V12 Secure Communication

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V12.1.1 | 1 | Só TLS 1.2 e 1.3, preferindo o mais novo | não aqui — o TLS do Storybook é o do GitHub Pages | — | — |
| V12.1.2 | 2 | Só suítes de cifra recomendadas | não aqui — o TLS do Storybook é o do GitHub Pages | — | — |
| V12.1.3 | 2 | Certificado de cliente mTLS conferido antes de usar a identidade | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V12.2.1 | 1 | TLS em todo serviço HTTP exposto, sem cair para texto puro | sim | atende | Storybook só em HTTPS: o GitHub Pages está com `https_enforced` ligado |
| V12.2.2 | 1 | Certificado público confiável nos serviços expostos | sim | atende | certificado público do GitHub Pages |
| V12.3.1 | 2 | Protocolo cifrado em toda conexão, inclusive banco | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V12.3.2 | 2 | Cliente TLS confere o certificado do servidor | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V12.3.3 | 2 | TLS entre serviços internos | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V12.3.4 | 2 | Certificados confiáveis entre serviços internos | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V13 Configuration

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V13.1.1 | 2 | Necessidades de comunicação documentadas | sim | atende | o que o projeto publica e onde está em [superficie-exposta.md](superficie-exposta.md); os componentes não falam com a rede |
| V13.2.1 | 2 | Comunicação entre componentes autenticada sem credencial fixa | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V13.2.2 | 2 | Privilégio mínimo entre componentes | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V13.2.3 | 2 | Sem credencial padrão entre serviços | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V13.2.4 | 2 | Lista de destinos externos permitidos | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V13.2.5 | 2 | Servidor configurado com lista de destinos | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V13.3.1 | 2 | Cofre de segredos para criar, guardar e destruir segredos | sim | parcial | em correção; o detalhe fica fora deste repositório público até a correção (decisão de 17/12/2026) |
| V13.3.2 | 2 | Acesso a segredo com privilégio mínimo | sim | parcial | em correção; o detalhe fica fora deste repositório público até a correção (decisão de 17/12/2026) |
| V13.4.1 | 1 | Sem .git nem metadados de versão na publicação | sim | atende | o GitHub Pages recebe só `apps/docs/dist` (`.github/workflows/docs.yml:31`); cada pacote publica só o `dist` (`"files"` do `package.json`) |
| V13.4.2 | 2 | Modo de depuração desligado em produção | sim | atende | o Storybook publicado é o build de produção; os pacotes não têm modo de depuração |
| V13.4.3 | 2 | Sem listagem de diretório | não aqui — o GitHub Pages não lista diretórios | — | — |
| V13.4.4 | 2 | Método TRACE não suportado | não aqui — servidor do GitHub Pages | — | — |
| V13.4.5 | 2 | Documentação e monitoração não expostas | não — a documentação é pública de propósito (decisão do dono de 18/11/2026) e não traz dado, segredo nem monitoração | — | — |

### V14 Data Protection

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V14.1.1 | 2 | Dados sensíveis identificados e classificados | sim | atende | [project.md](project.md), "Dados": o projeto não trata dado pessoal; o que fica no navegador está listado |
| V14.1.2 | 2 | Requisitos de proteção por nível documentados | sim | atende | [project.md](project.md), "Dados" |
| V14.2.1 | 1 | Dado sensível só no corpo ou cabeçalho, nunca na URL | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V14.2.2 | 2 | Dado sensível fora do cache de servidor | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V14.2.3 | 2 | Dado sensível não vai a terceiro não confiável | sim | atende | os componentes não mandam nada a terceiros: sem telemetria, sem fonte nem script de CDN |
| V14.2.4 | 2 | Controles por nível aplicados como documentado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V14.3.1 | 1 | Dado autenticado limpo do armazenamento do cliente | não aqui — o design-system não guarda dado de quem entrou; limpar o armazenamento ao sair é do app | — | — |
| V14.3.2 | 2 | Cache-Control: no-store contra cache do navegador | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V14.3.3 | 2 | Sem dado sensível no armazenamento do navegador | sim | atende | no `localStorage` só a marca "1" do `Announcement` dispensado (`packages/core/src/Announcement/Announcement.tsx:47-56`) e a hora do último uso do `useIdle` (`packages/hooks/src/useIdle.ts:16,48`); nada sensível |

### V15 Secure Coding and Architecture

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V15.1.1 | 1 | Prazos de correção de componentes documentados | sim | atende | prazos por gravidade em [standards.md](standards.md) (decisão de 17/12/2026) |
| V15.1.2 | 2 | Inventário de componentes (SBOM) de origem confiável | sim | parcial | em correção; o detalhe fica fora deste repositório público até a correção (decisão de 17/12/2026) |
| V15.1.3 | 2 | Funções caras documentadas, com defesa | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V15.2.1 | 1 | Componentes dentro do prazo de correção | sim | parcial | em correção; o detalhe fica fora deste repositório público até a correção (decisão de 17/12/2026) |
| V15.2.2 | 2 | Defesa de disponibilidade nas funções caras | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V15.2.3 | 2 | Produção só com o necessário, sem código de teste | sim | atende | pacote publicado só com o `dist` (`"files": ["dist"]`); testes, histórias e apps de demonstração ficam fora (os apps são privados) |
| V15.3.1 | 1 | Resposta só com os campos necessários | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V15.3.2 | 2 | Chamada externa não segue redirecionamento | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V15.3.3 | 2 | Defesa contra atribuição em massa | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V15.3.4 | 2 | IP original por campo confiável | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V15.3.5 | 2 | Tipos certos e comparação estrita | sim | atende | TypeScript em modo estrito (`packages/tsconfig/base.json:8`) e o lint `strictTypeChecked` (`packages/eslint-config/index.js:11`); nos pacotes, a única comparação não estrita é `id != null` (`packages/core/src/RecordList/RecordList.tsx:66`), de propósito: recusa `null` e `undefined` de uma vez |
| V15.3.6 | 2 | Poluição de protótipo em JavaScript | sim | atende | sem mescla recursiva de objetos: o tema se junta por espalhamento raso, componente por componente (`packages/provider/src/theme.ts:27-37`), e vem do código do app |
| V15.3.7 | 2 | Poluição de parâmetros HTTP | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

### V16 Security Logging and Error Handling

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V16.1.1 | 2 | Inventário do log: o quê, formato, onde, acesso e prazo | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.2.1 | 2 | Registro com quando, onde, quem e o quê | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.2.2 | 2 | Relógios sincronizados; horário em UTC | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.2.3 | 2 | Log só para os destinos documentados | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.2.4 | 2 | Formato de log comum e legível | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.2.5 | 2 | Dado sensível no log conforme o nível de proteção | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.3.1 | 2 | Toda autenticação registrada, com sucesso e falha | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.3.2 | 2 | Falha de autorização registrada | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.3.3 | 2 | Eventos de segurança documentados e tentativas de burla registradas | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.3.4 | 2 | Erro inesperado e falha de TLS registrados | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.4.1 | 2 | Codificação contra injeção no log | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.4.2 | 2 | Log protegido contra acesso e alteração | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.4.3 | 2 | Log enviado a sistema separado | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.5.1 | 2 | Mensagem genérica em erro inesperado | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.5.2 | 2 | Segue seguro quando um recurso externo falha | não — biblioteca sem log, servidor nem evento de segurança | — | — |
| V16.5.3 | 2 | Falha segura, sem fail-open | não — biblioteca sem log, servidor nem evento de segurança | — | — |

### V17 WebRTC

| ID ASVS | Nível | Requisito | Aplica? | Situação | Onde no código |
|---|---|---|---|---|---|
| V17.1.1 | 2 | TURN só para IP não reservado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V17.2.1 | 2 | Chave DTLS gerida pela política | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V17.2.2 | 2 | Suítes DTLS aprovadas | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V17.2.3 | 2 | Autenticação SRTP conferida | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V17.2.4 | 2 | Servidor de mídia resiste a SRTP malformado | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V17.3.1 | 2 | Sinalização resiste a inundação | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |
| V17.3.2 | 2 | Sinalização resiste a mensagem malformada | não — biblioteca de componentes: sem servidor, API, banco, sessão nem dado próprio; quem cumpre é o app que a usa | — | — |

---

Os resumos dos requisitos são nossos, em português, a partir do OWASP Application Security Verification Standard 5.0.0 (OWASP Foundation), e por isso esta página fica sob a licença **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/), não sob a MIT do restante do repositório. O texto oficial vale em caso de dúvida: https://github.com/OWASP/ASVS
