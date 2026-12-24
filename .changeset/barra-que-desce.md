---
"@countify-oficial/core": patch
---

AppShell no celular: quando as abas de baixo saem ao rolar, o que se apoia nelas (FormFooter, ActionBar, a barra do detalhe e a das marcadas) desce mesmo até a base. A regra tinha um `:has()` dentro de outro, que o navegador descarta.
