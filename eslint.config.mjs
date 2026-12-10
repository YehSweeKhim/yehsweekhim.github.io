import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const eslintConfig = [
  { ignores: ["node_modules/**", ".next/**", "out/**", "next-env.d.ts", "assets-originals/**"] },
  ...compat.extends("next/core-web-vitals"),
  {
    rules: {
      // The static export has no image optimisation server, so plain <img> is intended
      "@next/next/no-img-element": "off",
    },
  },
];

export default eslintConfig;
