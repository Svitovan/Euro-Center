import eslintPluginAstro from 'eslint-plugin-astro';

export default [
  // Базовые рекомендации ESLint для Astro
  ...eslintPluginAstro.configs.recommended,

  {
    ignores: ['dist/', '.astro/', 'node_modules/'],
  },
];
