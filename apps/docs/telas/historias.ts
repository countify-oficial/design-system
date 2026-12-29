import { readFileSync } from "node:fs";

interface Historia {
  id: string;
  title: string;
  name: string;
  type: string;
}
const { entries } = JSON.parse(readFileSync(new URL("../dist/index.json", import.meta.url), "utf8")) as { entries: Record<string, Historia> };
const todas = Object.values(entries).filter((h) => h.type === "story");

/** As histórias do Storybook montado, por componente. */
export const porComponente = [...new Set(todas.map((h) => h.title))].map((t) => [t, todas.filter((h) => h.title === t)] as const);
