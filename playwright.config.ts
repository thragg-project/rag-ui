import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:43819";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    locale: "en-US",
    launchOptions: { executablePath: process.env.CHROME_BIN || undefined },
  },
  webServer: { command: "npm run dev -- --host 127.0.0.1 --port 43819 --strictPort", url: baseURL },
});
