import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Layering: imports only point down
 *   app → layout → features → components / hooks → lib / content / config / i18n
 * Each entry forbids the layers above its own.
 */
const layer = (files, forbidden) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: forbidden.map((name) => ({
          group: [`@/${name}`, `@/${name}/**`],
          message: `Layering: this module may not depend on src/${name} (see README › Architecture).`,
        })),
      },
    ],
  },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  layer(["src/layout/**"], ["app"]),
  layer(["src/features/**"], ["app", "layout"]),
  layer(["src/components/**", "src/hooks/**"], ["app", "layout", "features"]),
  layer(
    ["src/lib/**", "src/content/**", "src/config/**", "src/i18n/**"],
    ["app", "layout", "features", "components", "hooks"],
  ),
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
]);

export default eslintConfig;
