import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

// Flat config (ESLint 9+/10). eslint-config-next ships flat configs natively
// from v16, so no FlatCompat bridge is needed.
export default defineConfig([
  ...nextVitals,
  {
    // New in eslint-plugin-react-hooks 7 (React Compiler rules). These five
    // spots predate the rule and work as intended; keep them visible as
    // warnings and fix them in a follow-up rather than in the tooling bump.
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "packages/**",
    "business-mapper/**",
  ]),
]);
