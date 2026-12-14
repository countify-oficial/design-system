import { useComponentProps } from "@countify-oficial/provider";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Card } from "../Card/Card";
import { Stack } from "../Stack/Stack";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./AuthLayout.module.css";

export interface AuthLayoutProps extends StylesApiProps<"root" | "main" | "card" | "logo" | "footer">, Omit<ComponentPropsWithRef<"div">, "className" | "style"> {
  /** A marca do programa, no alto do cartão. */
  logo?: ReactNode;
  /** A faixa de baixo, à direita: a versão e o "powered by". */
  footer?: ReactNode;
  /** Cartão de 720 em vez de 420: dois passos lado a lado (segundo fator em notebook). */
  wide?: boolean | undefined;
  /** O título e o formulário. */
  children?: ReactNode;
}

/** As telas sem sessão (entrar, convite, segundo fator), no desenho do login do Countify Label: cartão no meio e rodapé fino. */
export function AuthLayout(props: AuthLayoutProps) {
  const { logo, footer, wide, children, className, style, classNames, styles, ...rest } = useComponentProps("AuthLayout", {}, props);
  const getStyles = useStyles("AuthLayout", classes, { className, style, classNames, styles });
  return (
    <div {...rest} {...getStyles("root")}>
      <div {...getStyles("main")}>
        <div data-wide={wide || undefined} {...getStyles("card")}>
          {/* 32 de respiro no notebook; abaixo de 768 o Card para em 16 */}
          <Card component="main" padding="xl">
            <Stack gap="xl">
              {logo !== undefined && <div {...getStyles("logo")}>{logo}</div>}
              {children}
            </Stack>
          </Card>
        </div>
      </div>
      {footer !== undefined && <footer {...getStyles("footer")}>{footer}</footer>}
    </div>
  );
}
