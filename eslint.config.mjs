import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    rules: {
      // The static export has no image optimisation server, so plain <img> is intended
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores(["node_modules/**", ".next/**", "out/**", "next-env.d.ts"]),
]);
