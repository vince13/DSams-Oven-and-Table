import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/app/**/*.ts", "src/app/**/*.tsx", "src/components/**/*.ts", "src/components/**/*.tsx", "src/lib/**/*.ts", "src/lib/**/*.tsx"],
    ignores: ["**/*.spec.*", "**/*.test.*"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/data", "@/data/*"],
              message:
                "Import business, product, category, or careers data through `@/services/server` or props instead of `@/data/*` directly.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "src/services/demo/adapters.test.cjs",
      "src/components/menu/menu-helpers.test.cjs",
      "src/components/menu/menu-mp4-muxer.test.cjs",
    ],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
    "qa-evidence-2026-12-01-controlled/**",
  ]),
]);

export default eslintConfig;
