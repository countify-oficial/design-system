import { Tooltip, VisuallyHidden } from "@countify-oficial/core";
import { useComponentProps } from "@countify-oficial/provider";
import { tones, type Tone } from "@countify-oficial/tokens";
import { useId, type CSSProperties } from "react";
import { Header } from "./Calendar";
import { useDateLanes, type DateLanesBaseProps } from "./useDateLanes";
import cal from "./Calendar.module.css";
import classes from "./DateLanes.module.css";

export type DateLanesProps = DateLanesBaseProps & {
  /** Nome do grupo para o leitor de tela. Padrão: o título. */
  "aria-label"?: string | undefined;
  /** Classe da raiz. */
  className?: string | undefined;
  /** Estilo da raiz. */
  style?: CSSProperties | undefined;
};

const cor = (role: string) => `var(--cf-color-${role.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)})`;
const tom = (t: Tone): CSSProperties => ({ "--tone-c": cor(tones[t].c), "--tone-tint": cor(tones[t].tint) }) as CSSProperties;

/**
 * Raias sobre os dias (o "Linha do tempo" da tela Preço, 14/12/2026): cada raia tem nome e mostra períodos em barras
 * ou acontecimentos em pontos; a linha "Hoje" atravessa todas. As setas trocam o período. Cada raia é uma lista, e cada
 * barra e cada ponto dizem o período ou o dia ao leitor de tela.
 */
export function DateLanes(props: DateLanesProps) {
  const p = useComponentProps("DateLanes", {}, props);
  const l = useDateLanes(p);
  const id = useId();
  return (
    <div role="group" aria-label={p["aria-label"] ?? l.titulo} className={[cal["root"], classes["root"], p.className].filter(Boolean).join(" ")} style={p.style}>
      {p.onStartChange ? (
        <Header titulo={l.titulo} anterior={{ label: l.messages.previousPeriod, disabled: false, onPress: l.anterior }} proximo={{ label: l.messages.nextPeriod, disabled: false, onPress: l.proximo }} />
      ) : (
        <span className={cal["title"]}>{l.titulo}</span>
      )}
      <div className={classes["body"]}>
        <div className={classes["labels"]}>
          <span className={classes["axis"]} aria-hidden />
          {p.lanes.map((lane) => (
            <span key={lane.id} id={`${id}-${String(lane.id)}`} className={classes["label"]} data-marks={lane.marks ? true : undefined}>
              {lane.label}
            </span>
          ))}
        </div>
        <div className={classes["tracks"]}>
          <div className={classes["axis"]} aria-hidden>
            {l.eixo.map((t) => (
              <span key={t.key} className={classes["tick"]} style={{ left: `${t.left}%` }}>
                {t.label}
              </span>
            ))}
          </div>
          {p.lanes.map((lane) => (
            <ul key={lane.id} aria-labelledby={`${id}-${String(lane.id)}`} className={classes["lane"]} data-marks={lane.marks ? true : undefined}>
              {l.barras(lane).map(({ bar, left, width, cortadaAntes, cortadaDepois, periodo }) => (
                <Tooltip key={bar.id} label={periodo ? `${bar.title}, ${periodo}` : bar.title}>
                  <li
                    className={classes["bar"]}
                    data-variant={bar.variant ?? "light"}
                    data-cut-start={cortadaAntes || undefined}
                    data-cut-end={cortadaDepois || undefined}
                    style={{ left: `${left}%`, width: `${width}%`, ...tom(bar.color ?? "gray") }}
                  >
                    <span className={classes["barText"]}>{bar.title}</span>
                    {periodo && <VisuallyHidden>, {periodo}</VisuallyHidden>}
                  </li>
                </Tooltip>
              ))}
              {l.pontos(lane).map((ponto) => {
                const texto = ponto.marcas.map((m) => m.title).join("; ");
                const vistos = ponto.marcas.length > 2 ? [ponto.marcas[0]?.title, `+${ponto.marcas.length - 1} ${l.messages.more}`] : ponto.marcas.map((m) => m.title);
                return (
                  <li key={ponto.key} className={classes["mark"]} data-end={ponto.fim || undefined} style={{ left: `${ponto.left}%`, ...tom(ponto.color) }}>
                    {ponto.comTexto ? (
                      <>
                        <span className={classes["dot"]} aria-hidden />
                        <VisuallyHidden>{`${ponto.data}: ${texto}`}</VisuallyHidden>
                        <span className={classes["markText"]} aria-hidden>
                          {vistos.map((t, i) => (
                            <span key={i}>{t}</span>
                          ))}
                        </span>
                      </>
                    ) : (
                      // sem folga para o texto: o ponto recebe o foco e a dica mostra o que houve
                      <Tooltip label={`${ponto.data}: ${texto}`}>
                        <button type="button" className={classes["dot"]} aria-label={`${ponto.data}: ${texto}`} />
                      </Tooltip>
                    )}
                  </li>
                );
              })}
            </ul>
          ))}
          {l.hojeEm !== null && (
            <span className={classes["today"]} style={{ left: `${l.hojeEm}%` }} aria-hidden>
              <span className={classes["todayText"]}>{l.hojeTexto}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
