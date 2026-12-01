import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default [
  { ignores: ["dist/**", "node_modules/**", "public/**"] },
  js.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  prettier,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", caughtErrors: "none" }],
      "no-empty": ["error", { allowEmptyCatch: true }],
      // Tên component một chữ (Navbar, Footer) đang dùng sẵn
      "vue/multi-word-component-names": "off",
      "vue/require-default-prop": "off",
      // Dự án đang dùng v-html cho nội dung tự sinh, không phải input người dùng
      "vue/no-v-html": "warn",
      "vue/attributes-order": "off",
    },
  },
  {
    files: ["vite.config.js", "eslint.config.js", "vitest.config.js"],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ["**/*.test.js"],
    languageOptions: { globals: { ...globals.node, ...globals.vitest } },
  },
];
