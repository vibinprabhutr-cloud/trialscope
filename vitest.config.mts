import { defineConfig } from "vitest/config";

export default defineConfig({
  // Understand "@/lib/..." imports the same way Next.js does, using the paths in tsconfig.json.
    resolve: { tsconfigPaths: true },
    test: {
    // Run as if the server were in New York. India and GitHub's servers are at or ahead of UTC,
    // where some date mistakes don't show; west of UTC they do.
        env: { TZ: "America/New_York" },
    },
});