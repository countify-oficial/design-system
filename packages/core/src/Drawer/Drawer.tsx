import { useId, useMediaQuery } from "@countify-oficial/hooks";
import { useComponentProps } from "@countify-oficial/provider";
import { breakpoints, type Responsive } from "@countify-oficial/tokens";
import { useMergeRefs } from "@floating-ui/react";
import { useRef, type ComponentPropsWithRef, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { CloseButton } from "../CloseButton/CloseButton";
import { FocusTrap } from "../FocusTrap/FocusTrap";
import { keyboardInset } from "../keyboardInset";
import type { ModalBaseProps } from "../Modal/Modal";
import { Overlay } from "../Overlay/Overlay";
import { Portal } from "../Portal/Portal";
import { useCloseOnEscape, useScrollLock } from "../scrollLock";
import { useStyles, type StylesApiProps } from "../styles";
import { Transition, type TransitionName } from "../Transition/Transition";
import classes from "./Drawer.module.css";

export type DrawerPosition = "bottom" | "right" | "left";

export interface DrawerProps
  extends ModalBaseProps, StylesApiProps<"root" | "inner" | "content" | "header" | "title" | "close" | "body" | "footer">, Omit<ComponentPropsWithRef<"section">, "className" | "style" | "title"> {
  /** De onde vem, por ponto de quebra. Padrão: bottom (folha) no celular e right (painel de 380) a partir de 768. */
  position?: Responsive<DrawerPosition> | undefined;
  /** Largura do painel (right e left). Padrão: 380. */
  size?: CSSProperties["width"];
}

const entrada: Record<DrawerPosition, TransitionName> = { bottom: "slide-up", right: "slide-left", left: "slide-right" };

/** Folha que sobe no celular e painel lateral no computador, sobre o véu. Prende o foco e fecha com Esc. */
export function Drawer(props: DrawerProps) {
  const {
    opened, onClose, title, withCloseButton = true, closeButtonLabel, closeOnEscape = true, closeOnClickOutside = true, lockScroll = true, returnFocus = true, footer,
    position = { base: "bottom", sm: "right" }, size, children, id, ref, className, style, classNames, styles, ...rest
  } = useComponentProps("Drawer", {}, props);
  const getStyles = useStyles("Drawer", classes, { className, style, classNames, styles });
  const base = useId(id);
  const largo = useMediaQuery(`(min-width: ${breakpoints.sm}px)`);
  const pos = typeof position === "object" ? position : { base: position };
  const agora: DrawerPosition = (largo ? pos.sm : undefined) ?? pos.base;
  useScrollLock(opened && lockScroll);
  useCloseOnEscape(opened, () => {
    if (closeOnEscape) onClose();
  });
  // arrastar a alça ou o cabeçalho para baixo fecha a folha; o deslocamento vai direto no elemento (sem render por pixel)
  const folha = useRef<HTMLElement>(null);
  const refDaFolha = useMergeRefs([folha, ref]);
  const inicio = useRef<number | null>(null);
  const soltar = (e: PointerEvent) => {
    const el = folha.current;
    if (inicio.current === null || !el) return;
    const desceu = e.clientY - inicio.current;
    inicio.current = null;
    // passou de um quarto da folha: fecha (a saída continua de onde o dedo largou); menos que isso, volta ao lugar
    if (e.type === "pointerup" && desceu > el.offsetHeight / 4) onClose();
    else el.style.translate = "";
  };
  const arrasto = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if ((e.target as Element).closest("button")) return;
      inicio.current = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent) => {
      if (inicio.current !== null && folha.current) folha.current.style.translate = `0 ${Math.max(0, e.clientY - inicio.current)}px`;
    },
    onPointerUp: soltar,
    onPointerCancel: soltar,
  };
  const largura = typeof size === "number" ? `${size}px` : size;
  return (
    <Portal>
      <Transition mounted={opened} transition="fade" duration="slow">
        {(s) => <Overlay fixed style={s} />}
      </Transition>
      <Transition mounted={opened} transition={entrada[agora]} duration="slow">
        {(s) => (
          <div
            ref={keyboardInset}
            role="presentation"
            data-position={pos.base}
            data-position-sm={pos.sm}
            onClick={(e: MouseEvent<HTMLDivElement>) => closeOnClickOutside && e.target === e.currentTarget && onClose()}
            {...getStyles("inner", { "--drawer-size": largura ?? "var(--cf-side-panel-width)" })}
          >
            <FocusTrap active={opened} returnFocus={returnFocus}>
              <section
                id={base}
                role="dialog"
                aria-modal
                aria-labelledby={title !== undefined ? `${base}-title` : undefined}
                {...rest}
                ref={refDaFolha}
                {...getStyles("content")}
                style={{ ...getStyles("content").style, ...s }}
              >
                {agora === "bottom" && <div aria-hidden className={classes["handle"]} {...arrasto} />}
                {(title !== undefined || withCloseButton) && (
                  <div {...getStyles("header")} {...(agora === "bottom" && arrasto)}>
                    {title !== undefined && <h2 id={`${base}-title`} {...getStyles("title")}>{title}</h2>}
                    {withCloseButton && <CloseButton aria-label={closeButtonLabel} color="text2" onClick={onClose} {...getStyles("close")} />}
                  </div>
                )}
                <div {...getStyles("body")}>{children}</div>
                {footer !== undefined && <footer {...getStyles("footer")}>{footer}</footer>}
              </section>
            </FocusTrap>
          </div>
        )}
      </Transition>
    </Portal>
  );
}
