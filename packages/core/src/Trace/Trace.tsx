import { useControllableState, useId } from "@countify-oficial/hooks";
import { useComponentProps, useMessages } from "@countify-oficial/provider";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Collapse } from "../Collapse/Collapse";
import { Icon } from "../Icon/Icon";
import { Loader } from "../Loader/Loader";
import { useStyles, type StylesApiProps } from "../styles";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import classes from "./Trace.module.css";

/** done: feito (check verde); running: em andamento (girador); error: deu erro (alerta vermelho). */
export type TraceStepStatus = "done" | "running" | "error";

export interface TraceStep {
  /** O que fez ("Consultou as vendas de novembro"). */
  title: ReactNode;
  status: TraceStepStatus;
  /** À direita, em texto 2: o resultado ("12 lojas") ou uma ação ("Tentar de novo"). */
  detail?: ReactNode;
}

export interface TraceProps extends StylesApiProps<"root" | "control" | "chevron" | "list" | "step" | "icon" | "title" | "detail">, Omit<ComponentPropsWithRef<"div">, "className" | "style"> {
  /** Os passos, na ordem em que aconteceram. Vazio, o Trace não aparece. */
  steps: TraceStep[];
  /** O texto do botão. Padrão: "Pensando…" com um passo em andamento, "Parou com um erro" com um erro, ou "Feito em N passos". */
  summary?: ReactNode;
  /** Controlado: aberto? */
  opened?: boolean | undefined;
  /** Não controlado: começa aberto? Padrão: true. */
  defaultOpened?: boolean | undefined;
  onOpenedChange?: ((opened: boolean) => void) | undefined;
}

/** Os passos que o assistente fez para responder, numa lista que abre e fecha pelo resumo. */
export function Trace(props: TraceProps) {
  const messages = useMessages();
  const { steps, summary, opened, defaultOpened = true, onOpenedChange, className, style, classNames, styles, ...rest } = useComponentProps("Trace", {}, props);
  const getStyles = useStyles("Trace", classes, { className, style, classNames, styles });
  const idLista = useId();
  const [aberto, setAberto] = useControllableState({ value: opened, defaultValue: defaultOpened, onChange: onOpenedChange });
  const tem = (s: TraceStepStatus) => steps.some((p) => p.status === s);
  const resumo = summary ?? (tem("running") ? messages.thinking : tem("error") ? messages.traceError : messages.traceDone(steps.length));
  const estado = { done: messages.stepDone, running: messages.stepRunning, error: messages.stepError };
  // sem passos não há o que abrir: nada de "Feito em 0 passos"
  if (steps.length === 0) return null;
  return (
    <div {...rest} {...getStyles("root")}>
      <UnstyledButton aria-expanded={aberto} aria-controls={idLista} onClick={() => setAberto(!aberto)} {...getStyles("control")}>
        {resumo}
        <Icon name="chevron-down" size="xs" {...getStyles("chevron")} />
      </UnstyledButton>
      <Collapse in={aberto}>
        <ul id={idLista} {...getStyles("list")}>
          {steps.map((p, i) => (
            <li key={i} data-status={p.status} {...getStyles("step")}>
              <span aria-hidden {...getStyles("icon")}>
                {p.status === "running" ? <Loader size="xs" color="currentColor" label={false} /> : <Icon name={p.status === "done" ? "check" : "alert"} size="sm" />}
              </span>
              <span {...getStyles("title")}>
                {p.title}
                <VisuallyHidden>{`, ${estado[p.status]}`}</VisuallyHidden>
              </span>
              {p.detail !== undefined && <span {...getStyles("detail")}>{p.detail}</span>}
            </li>
          ))}
        </ul>
      </Collapse>
    </div>
  );
}
