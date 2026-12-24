---
"@countify-oficial/provider": minor
"@countify-oficial/dates": minor
---

DateInput: a data digitada errada continua escrita, com erro no campo, e o formulário não envia. Antes, a data fora do limite, o dia que não existe e o ano com dois dígitos sumiam ao sair do campo, e o app recebia vazio.

Mudança de comportamento para quem usa o `onChange`: a data fora do limite chega como foi escrita, e o texto incompleto ou o dia que não existe chega como data inválida (confira com `Number.isNaN(d.getTime())` antes de usar: `toISOString()` lança erro, e o JSON dela é `null`). `null` é só o campo apagado. Na web, o campo usa `setCustomValidity`: o formulário com `noValidate` precisa conferir `validity.customError` antes de salvar.

DateLanes: a barra com data inválida não aparece, em vez de derrubar a tela.
