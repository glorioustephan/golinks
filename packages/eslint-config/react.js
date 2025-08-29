const { FlatCompat } = require("@eslint/eslintrc");
const js = require("@eslint/js");
const compat = new FlatCompat();

module.exports = {
  extends: [
    ...compat.extends("eslint:recommended"),
    ...compat.extends("plugin:@typescript-eslint/recommended"),
    ...compat.extends("plugin:react/recommended"),
    ...compat.extends("plugin:react-hooks/recommended"),
    "prettier",
  ],
  ignores: ["node_modules/", "dist/", "build/"],
  parser: "@typescript-eslint/parser",
  plugins: ["@typescript-eslint", "react", "react-hooks", "react-refresh"],
  settings: {
    react: {
      version: "detect",
    },
  },
  rules: {
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off",
    "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
  },
};
