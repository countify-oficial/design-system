import { createContext } from "react";

/** O AppShell.Sidebar está recolhido: os NavLink dentro dele viram ícones. */
export const SidebarCollapsed = createContext(false);

/** O AppShell.Sidebar abrindo ou fechando: os grupos abertos abrem e fecham junto, para nada surgir nem sumir de uma vez. */
export const SidebarMotion = createContext<"opening" | "closing" | null>(null);
