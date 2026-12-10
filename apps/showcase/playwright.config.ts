import { defineConfig, devices } from "@playwright/test";

// A port of its own, so neither a running `next dev` nor the docs' tests get
// in the way.
//
// In CI the tests are cut into slices that run at the same time, and on a
// self-hosted machine they share its network and its cores. So each slice
// is given a port of its own and a number of workers, by .github/workflows/
// e2e.yml.
const port = Number(process.env.NUVUI_E2E_PORT ?? 3200);
const workers = Number(process.env.NUVUI_E2E_WORKERS) || undefined;
const isCI = Boolean(process.env.CI);

// For the test that presses a code block's copy button.
const clipboard = {
  permissions: ["clipboard-read", "clipboard-write"],
};

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  // Left alone, Playwright uses half the cores. A CI runner with a slice
  // to itself has two, and one worker would take twice as long over the
  // same tests.
  workers: workers ?? (isCI ? "100%" : undefined),
  // The JSON is what scripts/e2e-comment.mjs reads, to write the failures
  // on the pull request.
  reporter: isCI
    ? [
        ["github"],
        ["html", { open: "never" }],
        ["json", { outputFile: "test-results/results.json" }],
      ]
    : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry",
  },
  // Chromium, as a desktop and as a phone: Chrome on Android, with a
  // touch screen and a narrow one.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], ...clipboard } },
    { name: "mobile", use: { ...devices["Pixel 7"], ...clipboard } },
  ],
  // Serves `out`, which after a build is the whole site: this app's pages
  // and the docs' under /docs. So `pnpm build` has to come first. The turbo
  // task takes care of that.
  webServer: {
    command: `node ../../scripts/serve-static.mjs ${port} out`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
  },
});
