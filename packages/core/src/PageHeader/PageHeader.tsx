import { hasContent, useComponentProps, useMessages } from "@countify-oficial/provider";
import type { ComponentPropsWithRef, ElementType, MouseEventHandler, ReactElement, ReactNode } from "react";
import { ActionIcon } from "../ActionIcon/ActionIcon";
import { Button } from "../Button/Button";
import { HelpTip, useHelpLabel } from "../HelpTip/HelpTip";
import { Icon } from "../Icon/Icon";
import { Menu } from "../Menu/Menu";
import { useStyles, type StylesApiProps } from "../styles";
import { Title } from "../Title/Title";
import { UnstyledButton } from "../UnstyledButton/UnstyledButton";
import classes from "./PageHeader.module.css";

export interface PageHeaderProps
  extends StylesApiProps<"root" | "back" | "backLabel" | "lead" | "heading" | "title" | "actions" | "more">, Omit<ComponentPropsWithRef<"header">, "className" | "style" | "title"> {
  /** O título da página (h1): 22 no celular e 28 a partir de 768. */
  title: ReactNode;
  /** Nível do título: 1 (a página) ou 2 (um cabeçalho dentro dela, como o do item aberto no MasterDetail: h2 de 22). Padrão: 1. */
  order?: 1 | 2 | undefined;
  /** Antes do título, a 12 dele: a miniatura do item, como o ImageInput compact. */
  leftSection?: ReactNode;
  /** Para que serve a página: fica no "i" ao lado do título, e não na tela. */
  help?: ReactNode;
  /** Nome do "i" para o leitor de tela. Padrão: "Ajuda" do provider e o título, quando o título é texto. */
  helpLabel?: string | undefined;
  /** Nome da tela de origem, no link de voltar do computador ("Ajustes"). No celular aparece só a seta. Padrão: "Voltar" do provider. */
  backLabel?: string | undefined;
  /** Destino do voltar, quando ele é um link. */
  backHref?: string | undefined;
  /** Clique no voltar. O voltar só aparece com backHref ou onBack. */
  onBack?: MouseEventHandler<HTMLElement> | undefined;
  /**
   * As ações da página, à direita. Com mais de um botão, só o principal fica à vista; os outros vão no PageHeader.More
   * (⋯), ao lado dele.
   */
  children?: ReactNode;
}

/**
 * Cabeçalho de página: o título e as ações à direita. No computador, o voltar é um link acima do título, com o nome
 * da tela de origem; no celular, a seta redonda antes do título.
 */
function PageHeaderRoot(props: PageHeaderProps) {
  const messages = useMessages();
  const { title, order = 1, leftSection, help, helpLabel, backLabel, backHref, onBack, children, className, style, classNames, styles, ...rest } = useComponentProps("PageHeader", {}, props);
  const getStyles = useStyles("PageHeader", classes, { className, style, classNames, styles });
  const comVoltar = backHref !== undefined || onBack !== undefined;
  const nomeDaAjuda = useHelpLabel(helpLabel, title);
  const nomeDoVoltar = backLabel ?? messages.back;
  const titulo = (
    <Title order={order} size={order === 2 ? "screenTitle" : undefined} {...getStyles("title")}>
      {title}
    </Title>
  );
  const cabeca = hasContent(help) ? (
    <div {...getStyles("heading")}>
      {titulo}
      <HelpTip label={nomeDaAjuda}>{help}</HelpTip>
    </div>
  ) : (
    titulo
  );
  return (
    <header data-with-back={comVoltar || undefined} {...rest} {...getStyles("root")}>
      {comVoltar && (
        <UnstyledButton component={(backHref !== undefined ? "a" : "button") as ElementType} href={backHref} aria-label={nomeDoVoltar} onClick={onBack} {...getStyles("back")}>
          <Icon name="back" />
          <span {...getStyles("backLabel")}>{nomeDoVoltar}</span>
        </UnstyledButton>
      )}
      {hasContent(leftSection) ? (
        <div {...getStyles("lead")}>
          {leftSection}
          {cabeca}
        </div>
      ) : (
        cabeca
      )}
      {children !== undefined && children !== null && children !== false && <div {...getStyles("actions")}>{children}</div>}
    </header>
  );
}

export interface PageHeaderMoreProps extends StylesApiProps<"more"> {
  /** Os outros botões da página: Menu.Item. */
  children: ReactNode;
  /**
   * O botão principal (Salvar). Com ele, os dois viram um botão dividido no canto direito: [ Salvar | ⋯ ]. Sem ele
   * (quem só vê a página), fica o ⋯ sozinho.
   */
  primary?: ReactNode;
  /** Nome do ⋯ para o leitor de tela. Padrão: "Mais ações" do provider. */
  "aria-label"?: string | undefined;
}

/** O ⋯ das ações do PageHeader: abre os botões que não são o principal ("Salvar e novo", "Duplicar"); o menu abre pela direita. */
function PageHeaderMore(props: PageHeaderMoreProps) {
  const messages = useMessages();
  const { children, primary, "aria-label": nome, className, style, classNames, styles } = useComponentProps("PageHeaderMore", {}, props);
  const getStyles = useStyles("PageHeader", classes, { className, style, classNames, styles }, "more");
  const rotulo = nome ?? messages.moreActions;
  const menu = (alvo: ReactNode) => (
    <Menu position="bottom-end" closeOnMouseLeave>
      <Menu.Target>{alvo as ReactElement<Record<string, unknown>>}</Menu.Target>
      <Menu.Dropdown>{children}</Menu.Dropdown>
    </Menu>
  );
  if (!hasContent(primary))
    return menu(
      <ActionIcon variant="default" aria-label={rotulo} {...getStyles("more")}>
        <Icon name="dots" />
      </ActionIcon>,
    );
  return (
    <Button.Group aria-label={messages.pageActions} {...getStyles("more")}>
      {primary}
      {menu(
        <Button aria-label={rotulo}>
          <Icon name="dots" />
        </Button>,
      )}
    </Button.Group>
  );
}

/** Cabeçalho de página (o título e as ações à direita); PageHeader.More é o ⋯ com os outros botões. */
export const PageHeader = Object.assign(PageHeaderRoot, { More: PageHeaderMore });
