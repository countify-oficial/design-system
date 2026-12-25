---
"@countify-oficial/provider": minor
"@countify-oficial/dates": minor
---

TimeInput: a hora errada (25:99) ou incompleta (14:3) continua escrita, com erro no campo, e o formulário não envia. Antes, ao sair do campo, voltava a última hora boa, ou nada, sem aviso.

Mudança de comportamento para quem usa o `onChange`: ele passa a ser chamado a cada mudança, com o texto do campo, também errado ou incompleto. Guarde o texto como veio e confira com `parseTime` só ao salvar ou calcular: trocar o texto errado por `""` no `onChange` apaga o que a pessoa ainda digita, e a hora some sem aviso. `""` é só o campo apagado. O valor "9:30" aparece como 09:30. Na web, o campo usa `setCustomValidity`: o formulário com `noValidate` precisa conferir `validity.customError` antes de salvar.
