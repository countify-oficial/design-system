# O dia de hoje dito pelo app (`today` no CountifyProvider)

- **Status:** rascunho, 24/12/2026
- **Pedido por:** o dono, em 24/12/2026: "Use sempre horário do servidor"
- **Pacotes:** provider, dates, core e native

## O que é

O app diz que dia é hoje num lugar só, e nenhum componente olha o relógio do aparelho, que pode estar errado.

## API

| Prop | Tipo | Padrão | O que faz |
|---|---|---|---|
| `today` | `string`, "AAAA-MM-DD" | — | O dia de hoje. Sem ele, vale o relógio do aparelho, como antes |

- **É o dia escrito, e não uma `Date`:** o fuso do computador não entra na conta. Quem sabe o fuso da loja é o app.
- Um provider dentro de outro, sem `today`, segue o de fora. O texto que não é um dia ("2026-02-30") não conta.
- `useCountifyTheme().today` devolve o texto, e `currentDay(today)` a `Date` dele, à meia-noite do aparelho, ou o relógio sem ele. `groupByDay`, que é função solta, recebe `now: currentDay(today)` de quem a chama.
- **Quem lê dele:** `Calendar` (o dia, o mês e o ano marcados, o mês em que abre e o "hoje" lido em voz alta), `EventCalendar`, `DatePicker`, `DateTimePicker`, `DateInput`, `DateLanes` (o `today` dele continua valendo por cima) e `NotificationList` ("hoje" e "ontem").
- **Mudou com a tela aberta**, porque virou meia-noite ou o servidor respondeu depois: a marca e os nomes acompanham. O mês à vista não pula sozinho, porque a pessoa pode estar em outro. O campo de data refaz a conta ao abrir.
- **Limite do `NotificationList`:** o "hoje" vem do app, mas o dia de cada aviso ainda sai do fuso do aparelho. Com o fuso errado, o aviso de perto da meia-noite pode cair no grupo vizinho.
- O `useIdle` continua no relógio do aparelho: mede tempo parado, e não data.

## Plataformas

Web, Electron e celular: ok.

## Requisitos ASVS atendidos

Nenhum: não há entrada de fora nem dado guardado.

## Critérios para dar como pronto

- [ ] Relógio do computador um dia à frente e um atrás, na virada do ano: o mês em que abre, o dia, o mês e o ano marcados e os grupos de aviso são os do `today` (`today.test.tsx` e `NotificationList.test.tsx`).
- [ ] Sem `today`, os testes que já existiam passam sem mudança.
- [ ] O dia muda com o calendário aberto, e a marca acompanha.
- [ ] `pnpm check` passando e changeset escrito.

## Fora do escopo

`today` em cada calendário, para a loja de outro fuso na mesma tela: entra quando uma tela precisar.
