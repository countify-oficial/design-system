import { defineConfig } from "@playwright/test";

const url = "http://localhost:6107";

/** Abre o Storybook montado no Chrome e no motor do Safari. Rode com `pnpm telas`, que monta antes. */
export default defineConfig({
  testDir: "telas",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  reporter: "line",
  use: { baseURL: url, contextOptions: { reducedMotion: "reduce" } },
  // o Chrome é o instalado na máquina (o do GitHub já vem com ele); o WebKit: `playwright install webkit`
  projects: [
    { name: "chrome", use: { browserName: "chromium", channel: "chrome" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: { command: "vite preview --outDir dist --port 6107 --strictPort", url },
});
