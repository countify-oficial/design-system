---
"@countify-oficial/core": patch
---

Leitor de tela: o "Carregando" do SkeletonMask, do SkeletonLoader e do Splash entra um instante (100 ms) depois da região de aviso, para ser anunciado; o SkeletonLoader deixa de ter aria-busy na própria região, que calava o aviso.
