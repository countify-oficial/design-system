---
"@countify-oficial/provider": minor
"@countify-oficial/dates": minor
"@countify-oficial/core": minor
"@countify-oficial/native": minor
---

`today` no `CountifyProvider`: o app diz que dia é hoje ("2026-12-24"), por exemplo pela hora do servidor, e os calendários, os campos de data, o `DateLanes` e o `NotificationList` seguem esse dia em vez do relógio do aparelho. Sem ele, nada muda. `currentDay(today)` devolve a data dele.
