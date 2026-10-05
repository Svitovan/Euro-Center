import js from "@eslint/js";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import eslintPluginAstro from "eslint-plugin-astro";
import globals from "globals";

export default [
  {
    ignores: [
      "dist/",
      ".astro/",
      "node_modules/",
      "public/map/assets/",
      "public/images/",
    ],
  },

  // Base JS recommended rules for all files
  js.configs.recommended,

  // TypeScript files with typescript-eslint rules
  ...tsPlugin.configs["flat/recommended"].map((config) => ({
    ...config,
    files: ["**/*.ts", "**/*.tsx"],
  })),

  // Node environment for configs and test scripts
  {
    files: ["*.mjs", "**/*.mjs", "tests/**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },
  },

  // Browser scripts in src and public
  {
    files: ["src/scripts/**/*.js", "public/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      "prefer-rest-params": "off",
      "no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },

  // Astro files
  ...eslintPluginAstro.configs.recommended,
  {
    files: [
      "*.astro",
      "**/*.astro",
      "*.astro/*.js",
      "**/*.astro/*.js",
      "*.astro/*.ts",
      "**/*.astro/*.ts",
    ],
    languageOptions: {
      parser: eslintPluginAstro.parser,
      parserOptions: {
        parser: tsParser,
        extraFileExtensions: [".astro"],
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      "prefer-rest-params": "off",
      "no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
];
