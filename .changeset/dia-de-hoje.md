---
"@countify-oficial/provider": minor
"@countify-oficial/dates": minor
"@countify-oficial/core": minor
"@countify-oficial/native": minor
---

O app pode dizer que dia é hoje, por exemplo o do servidor, com `today="2026-12-24"` no `CountifyProvider`. Ele vale para os calendários, os campos de data, o `DateLanes` e os grupos "hoje" e "ontem" dos avisos (`NotificationList`), no lugar do relógio do aparelho. Quem não passar nada continua como antes. `currentDay(today)` devolve a data dele.
