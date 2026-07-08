// Flat ESLint config shared across the whole workspace (all artifacts + libs).
//
// TODO(architecture): once specific artifacts (e.g. a Node/Express service vs.
// a React/Vite frontend) have concrete linting needs beyond these shared
// rules, add per-package overrides here rather than duplicating config in
// every package.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import prettierConfig from "eslint-config-prettier";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/build/**",
      "**/node_modules/**",
      "**/.cache/**",
      "**/generated/**",
      "**/*.tsbuildinfo",
      // Next.js build output (artifacts/*-next-style apps) — generated code,
      // not hand-written app code.
      "**/.next/**",
      "**/next-env.d.ts",
      // Replit platform tooling, not workspace application code.
      ".local/**",
      // Replit-specific: migration backup directory — contains its own
      // tsconfig.json which confuses typescript-eslint's root detection.
      ".migration-backup/**",
      // Vendored shadcn/ui component kit + scaffold hooks shipped by the
      // artifact bootstrap templates. Not hand-written app code — don't lint
      // it as if it were.
      "**/components/ui/**",
      "**/hooks/use-mobile.tsx",
      "**/hooks/use-toast.ts",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{js,mjs,cjs,ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    files: ["artifacts/*/src/**/*.{ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      // Only the well-established, stable rules-of-hooks checks. The rest of
      // `reactHooks.configs.recommended` targets React Compiler-style purity
      // constraints that are too strict/noisy for a general app baseline.
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    },
  },
  prettierConfig,
);
