import { defineConfig } from "vitest/config";

/* Unit tests only. The end-to-end specs live in `tests/` and belong to
   Playwright, so this file must not pick them up — a `.spec.ts` here would be
   loaded by both runners and fail the one that cannot start a browser. */
export default defineConfig({
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});
