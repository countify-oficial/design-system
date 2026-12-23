import { useComponentProps, useMessages } from "@countify-oficial/provider";
import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { Icon } from "../Icon/Icon";
import { Menu, type MenuProps } from "../Menu/Menu";
import { useStyles, type StylesApiProps } from "../styles";
import classes from "./SplitButton.module.css";

export interface SplitButtonProps extends StylesApiProps {
  /** O nome dos dois botões juntos para o leitor de tela ("Responder a nota"). */
  "aria-label": string;
  /** O botão principal: um Button (cheio), com a ação mais comum. */
  children: ReactNode;
  /** As outras ações: Menu.Item. */
  menu: ReactNode;
  /** O nome do ⋯ para o leitor de tela. Padrão: "Mais ações" do provider. */
  menuLabel?: string | undefined;
  /** Onde o menu abre. Padrão: bottom-end; numa barra embaixo, top-end. */
  position?: MenuProps["position"];
  /** Tirar o mouse do menu fecha. Padrão: false. */
  closeOnMouseLeave?: boolean | undefined;
}

/** O botão dividido: a ação mais comum e, colado nela, o ⋯ com as outras. */
export function SplitButton(props: SplitButtonProps) {
  const messages = useMessages();
  const { "aria-label": nome, children, menu, menuLabel, position = "bottom-end", closeOnMouseLeave, className, style, classNames, styles } = useComponentProps("SplitButton", {}, props);
  const getStyles = useStyles("SplitButton", classes, { className, style, classNames, styles });
  return (
    <Button.Group aria-label={nome} {...getStyles("root")}>
      {children}
      <Menu position={position} closeOnMouseLeave={closeOnMouseLeave}>
        <Menu.Target>
          <Button aria-label={menuLabel ?? messages.moreActions}>
            <Icon name="dots" />
          </Button>
        </Menu.Target>
        <Menu.Dropdown>{menu}</Menu.Dropdown>
      </Menu>
    </Button.Group>
  );
}
