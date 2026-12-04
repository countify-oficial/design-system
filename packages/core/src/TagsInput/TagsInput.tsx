import { useControllableState } from "@countify-oficial/hooks";
import { filterCombobox, normalizeSearch, parseComboboxData, useComponentProps, useMessages, type ComboboxData } from "@countify-oficial/provider";
import { useEffect, useMemo, useRef, useState, type ComponentPropsWithRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { CloseButton } from "../CloseButton/CloseButton";
import { Combobox } from "../Combobox/Combobox";
import { ComboboxOptions } from "../Combobox/Options";
import { Pill } from "../Pill/Pill";
import { PillsInput, type PillsInputProps } from "../PillsInput/PillsInput";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import classes from "./TagsInput.module.css";

export interface TagsInputProps extends Omit<PillsInputProps, "onChange" | "defaultValue" | "rightSection" | "children"> {
  /** Sugestões (as já usadas somem da lista). */
  data?: ComboboxData | undefined;
  value?: string[] | undefined;
  defaultValue?: string[] | undefined;
  onChange?: ((value: string[]) => void) | undefined;
  /** No máximo quantas. */
  maxTags?: number | undefined;
  /** Aceita repetidas (sem diferenciar acento e maiúsculas). Padrão: false. */
  allowDuplicates?: boolean | undefined;
  /** Caracteres que fecham uma etiqueta ao digitar. Padrão: vírgula. */
  splitChars?: string[] | undefined;
  clearable?: boolean | undefined;
  placeholder?: string | undefined;
  limit?: number | undefined;
  inputProps?: ComponentPropsWithRef<"input"> | undefined;
  /** A pessoa reordena as etiquetas: arrastando (mouse ou dedo) ou com Alt + seta para o lado na etiqueta. O onChange recebe a nova ordem. */
  sortable?: boolean | undefined;
  /** Etiquetas que não saem (ex.: subcategoria com produtos): sem o ×, e o Backspace não as tira. Continuam ordenáveis e editáveis. */
  lockedValues?: string[] | undefined;
  /** Texto menor dentro da etiqueta, depois do nome (ex.: quantos produtos). Quando é texto ou número, entra no nome lido ("P, 8"). */
  pillDescription?: ((value: string) => ReactNode) | undefined;
  /** Duplo clique, Enter ou F2 na etiqueta troca o nome: Enter ou sair do campo grava, Esc desiste. Vazio ou repetido não entra. */
  editable?: boolean | undefined;
  /** Depois do onChange de uma etiqueta renomeada: a posição dela, o nome de antes e o novo. */
  onRename?: ((index: number, from: string, to: string) => void) | undefined;
}

type Alvo = { indice: number; onde: "before" | "after" };

// o arrasto só começa depois de o ponteiro andar isto (px): clique e duplo clique continuam sendo clique
const ARRASTO_MINIMO = 4;

/** Campo de etiquetas livres: Enter (ou vírgula) cria; Backspace no campo vazio tira a última. */
export function TagsInput(props: TagsInputProps) {
  const messages = useMessages();
  const {
    data = [], value, defaultValue, onChange, maxTags, allowDuplicates, splitChars = [","], clearable, placeholder, limit, inputProps, disabled,
    sortable, lockedValues, pillDescription, editable, onRename, ...rest
  } = useComponentProps("TagsInput", {}, props);
  const grupos = useMemo(() => parseComboboxData(data), [data]);
  const [tags, setTags] = useControllableState<string[]>({ value, defaultValue: defaultValue ?? [], onChange });
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [arrasto, setArrasto] = useState<{ de: number; alvo: Alvo | null } | null>(null);
  const inicioDoArrasto = useRef<{ x: number; y: number } | null>(null);
  const [aviso, setAviso] = useState("");
  // a etiqueta muda de lugar ou sai, e o navegador tira o foco dela: depois de redesenhar, o foco vai para esta posição (-1: o campo)
  const focarDepois = useRef<{ caixa: Element | null; indice: number } | null>(null);
  const desistiu = useRef(false);
  const campoDaEdicao = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const f = focarDepois.current;
    if (!f) return;
    focarDepois.current = null;
    f.caixa?.querySelector<HTMLElement>(f.indice < 0 ? "input" : `[data-tag-index="${f.indice}"]`)?.focus();
  });
  useEffect(() => {
    campoDaEdicao.current?.focus();
    campoDaEdicao.current?.select();
  }, [editando]);

  const igual = (a: string, b: string) => normalizeSearch(a) === normalizeSearch(b);
  const travada = (t: string | undefined) => t !== undefined && !!lockedValues?.includes(t);
  const adicionar = (lista: string[]) => {
    const novas = [...tags];
    for (const bruto of lista) {
      const t = bruto.trim();
      if (!t || (maxTags !== undefined && novas.length >= maxTags)) continue;
      if (!allowDuplicates && novas.some((x) => igual(x, t))) continue;
      novas.push(t);
    }
    if (novas.length !== tags.length) setTags(novas);
    setBusca("");
  };
  const mover = (de: number, para: number) => {
    const t = tags[de];
    if (t === undefined || para < 0 || para >= tags.length || para === de) return;
    setTags(tags.toSpliced(de, 1).toSpliced(para, 0, t));
    setAviso(messages.tagMoved(t, para + 1, tags.length));
  };
  const renomear = (i: number, texto: string) => {
    setEditando(null);
    const de = tags[i];
    const t = texto.trim();
    if (de === undefined || !t || t === de || (!allowDuplicates && tags.some((x, k) => k !== i && igual(x, t)))) return;
    setTags(tags.with(i, t));
    onRename?.(i, de, t);
  };
  const tirar = (i: number) => setTags(tags.toSpliced(i, 1));
  const pararArrasto = () => {
    inicioDoArrasto.current = null;
    setArrasto(null);
  };
  const pedirFoco = (el: Element, indice: number) => {
    focarDepois.current = { caixa: el.closest("[data-tag-index]")?.parentElement ?? null, indice };
  };

  const sugestoes = filterCombobox(grupos.map((g) => ({ ...g, items: g.items.filter((i) => allowDuplicates || !tags.some((x) => igual(x, i.value))) })), busca, limit);
  const separador = new RegExp(`[${splitChars.map((c) => c.replace(/[\]\\^-]/g, "\\$&")).join("")}]`);
  const ordenavel = !!sortable && !disabled;
  const comFoco = ordenavel || (!!editable && !disabled);
  return (
    <Combobox opened={aberto && sugestoes.length > 0 && !disabled} onOpenedChange={setAberto} disabled={disabled} onOptionSubmit={(v) => adicionar([v])}>
      <Combobox.Anchor>
        <PillsInput
          {...rest}
          disabled={disabled}
          rightSection={clearable && tags.some((t) => !travada(t)) ? <CloseButton aria-label={messages.clear} color="text2" onClick={() => setTags(tags.filter(travada))} /> : undefined}
        >
          {tags.map((t, i) => {
            const descricao = pillDescription?.(t);
            if (editando === i)
              return (
                <Pill key={`${t}-${i}`} data-tag-index={i} description={descricao} className={classes["editing"]}>
                  <input
                    ref={campoDaEdicao}
                    aria-label={messages.renameTag(t)}
                    defaultValue={t}
                    size={Math.max(t.length, 1)}
                    className={classes["edit"]}
                    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                      if (e.key !== "Enter" && e.key !== "Escape") return;
                      // Esc não fecha a janela em volta; Enter não envia o formulário
                      e.preventDefault();
                      e.stopPropagation();
                      desistiu.current = e.key === "Escape";
                      pedirFoco(e.currentTarget, i);
                      e.currentTarget.blur();
                    }}
                    // sair do campo é o único lugar que grava: Enter e Esc também passam por aqui
                    onBlur={(e) => {
                      renomear(i, desistiu.current ? t : e.currentTarget.value);
                      desistiu.current = false;
                    }}
                  />
                </Pill>
              );
            const removivel = !travada(t);
            const alvo = arrasto?.alvo?.indice === i ? arrasto.alvo.onde : undefined;
            const atalhos = [ordenavel && "Alt+ArrowLeft Alt+ArrowRight", editable && "Enter F2", removivel && "Delete"].filter(Boolean).join(" ");
            return (
              <Pill
                key={`${t}-${i}`}
                data-tag-index={i}
                withRemoveButton={removivel}
                disabled={disabled}
                onRemove={() => tirar(i)}
                description={descricao}
                {...(comFoco
                  ? {
                  tabIndex: 0,
                  role: "group",
                  "aria-roledescription": messages.tag,
                  "aria-label": typeof descricao === "string" || typeof descricao === "number" ? `${t}, ${descricao}` : t,
                  "aria-keyshortcuts": atalhos,
                  onDoubleClick: () => editable && setEditando(i),
                  onKeyDown: (e: KeyboardEvent<HTMLSpanElement>) => {
                    const lado = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
                    if (ordenavel && e.altKey && lado !== 0) {
                      // sempre: Alt + seta para o lado também é o "voltar" do navegador
                      e.preventDefault();
                      pedirFoco(e.currentTarget, i + lado);
                      mover(i, i + lado);
                    } else if (editable && (e.key === "Enter" || e.key === "F2")) {
                      e.preventDefault();
                      setEditando(i);
                    } else if (removivel && (e.key === "Delete" || e.key === "Backspace")) {
                      e.preventDefault();
                      pedirFoco(e.currentTarget, -1);
                      tirar(i);
                    }
                  },
                }
                  : {})}
                {...(ordenavel
                  ? {
                  "data-dragging": arrasto?.de === i || undefined,
                  "data-drop": alvo,
                  onPointerDown: (e: PointerEvent<HTMLSpanElement>) => {
                    if (e.button !== 0 || (e.target as Element).closest("button")) return;
                    inicioDoArrasto.current = { x: e.clientX, y: e.clientY };
                    e.currentTarget.setPointerCapture(e.pointerId);
                  },
                  onPointerMove: (e: PointerEvent<HTMLSpanElement>) => {
                    const inicio = inicioDoArrasto.current;
                    if (!inicio || (!arrasto && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < ARRASTO_MINIMO)) return;
                    const sob = document.elementFromPoint(e.clientX, e.clientY);
                    const etiqueta = sob?.closest<HTMLElement>("[data-tag-index]");
                    const caixa = e.currentTarget.parentElement;
                    let novo = arrasto?.alvo ?? null;
                    if (etiqueta && etiqueta !== e.currentTarget && etiqueta.parentElement === caixa) {
                      const r = etiqueta.getBoundingClientRect();
                      novo = { indice: Number(etiqueta.dataset["tagIndex"]), onde: e.clientX < r.left + r.width / 2 ? "before" : "after" };
                    } else if (etiqueta === e.currentTarget || !caixa?.contains(sob)) novo = null;
                    // no vão entre duas etiquetas, fica o alvo de antes
                    setArrasto({ de: i, alvo: novo });
                  },
                  onPointerUp: (e: PointerEvent<HTMLSpanElement>) => {
                    pararArrasto();
                    if (!arrasto?.alvo) return;
                    // a posição final conta a etiqueta que saiu da frente
                    const para = arrasto.alvo.indice + (arrasto.alvo.onde === "after" ? 1 : 0);
                    const final = para > i ? para - 1 : para;
                    pedirFoco(e.currentTarget, final);
                    mover(i, final);
                  },
                  onPointerCancel: pararArrasto,
                }
                  : {})}
                className={[ordenavel && classes["sortable"], editable && !disabled && classes["editable"]].filter(Boolean).join(" ") || undefined}
              >
                {t}
              </Pill>
            );
          })}
          {ordenavel && <VisuallyHidden role="status">{aviso}</VisuallyHidden>}
          <Combobox.Target>
            <PillsInput.Field
              {...inputProps}
              value={busca}
              placeholder={tags.length === 0 ? placeholder : undefined}
              onChange={(e) => {
                const t = e.currentTarget.value;
                if (splitChars.length > 0 && separador.test(t)) {
                  const partes = t.split(separador);
                  adicionar(partes.slice(0, -1));
                  setBusca(partes.at(-1) ?? "");
                } else setBusca(t);
                setAberto(true);
                inputProps?.onChange?.(e);
              }}
              onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter" && busca.trim() !== "" && !e.defaultPrevented) {
                  e.preventDefault();
                  adicionar([busca]);
                } else if (e.key === "Backspace" && busca === "" && tags.length > 0 && !travada(tags.at(-1))) setTags(tags.slice(0, -1));
                inputProps?.onKeyDown?.(e);
              }}
              onBlur={(e) => {
                if (busca.trim() !== "") adicionar([busca]);
                inputProps?.onBlur?.(e);
              }}
            />
          </Combobox.Target>
        </PillsInput>
      </Combobox.Anchor>
      <Combobox.Dropdown>
        <ComboboxOptions grupos={sugestoes} escolhidos={[]} withCheckIcon={false} />
      </Combobox.Dropdown>
    </Combobox>
  );
}
