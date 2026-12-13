import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Claude Code skills and tools live here; they are not part of the website.
    ".claude/**",
    // HyperFrames video projects: plain browser scripts, not part of the website.
    "videos/**",
    // Kit files copied unchanged from the taste skill (the skill's gate fails any edit to them).
    "public/assets/**",
  ]),
]);

export default eslintConfig;
