import tseslint from "typescript-eslint";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import prettierRecommended from "eslint-plugin-prettier/recommended";

export default tseslint.config(
  {
    ignores: ["build/**", "node_modules/**", "public/**"],
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    extends: [
      tseslint.configs.eslintRecommended,
      tseslint.configs.recommended,
      react.configs.flat.recommended,
      react.configs.flat["jsx-runtime"],
    ],
    plugins: {
      "react-hooks": reactHooks,
    },
    settings: {
      react: {
        // Explicit, not "detect": eslint-plugin-react 7.37.5's version
        // detection calls context.getFilename(), which ESLint 10 removed
        // (jsx-eslint/eslint-plugin-react#3977). Bump with the react package.
        version: "19.3",
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: "off",
    },
    languageOptions: {
      ecmaVersion: 2018,
      sourceType: "module",
    },
    rules: {
      // Keep the two classic hooks rules; the React Compiler rules added to
      // the v7 preset are left for a separate change.
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      // Options below keep the typescript-eslint v7 behaviour this codebase
      // was written against (v8 tightened these defaults).
      "@typescript-eslint/no-empty-object-type": [
        "error",
        { allowInterfaces: "with-single-extends" },
      ],
      "@typescript-eslint/no-unused-expressions": [
        "error",
        { allowShortCircuit: true, allowTernary: true },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^(_|React)",
          caughtErrors: "none",
        },
      ],
    },
  },
  {
    // Type-aware check for unhandled promises (SonarCloud S9383). Mark an
    // intentionally detached promise with `void`, or attach a `.catch`.
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
    },
  },
  prettierRecommended
);
