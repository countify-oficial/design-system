#!/bin/sh
# Só se publica a main já enviada e sem nada por gravar: a versão seguinte sai dela.
nao() { echo "Não publicado: $1" >&2; exit 1; }
[ "$(git branch --show-current)" = main ] || nao "você não está na main."
[ -z "$(git status --porcelain)" ] || nao "há arquivos novos ou mudados fora do commit."
git fetch --quiet origin main || nao "não consegui falar com o GitHub."
[ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] || nao "sua main está diferente da main do GitHub."
