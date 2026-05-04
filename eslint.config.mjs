import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import vue from 'eslint-plugin-vue';
import globals from 'globals';

export default [
  {
    ignores: ['node_modules', '.nuxt', '.output', 'dist'],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs['flat/recommended'],

  {
    files: ['**/*.js', '**/*.ts', '**/*.vue'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        // Nuxt auto-imports
        defineNuxtConfig: 'readonly',
        defineNuxtPlugin: 'readonly',
        defineNitroPlugin: 'readonly',
        defineEventHandler: 'readonly',
        readBody: 'readonly',
        createError: 'readonly',
        setCookie: 'readonly',
        getCookie: 'readonly',
        deleteCookie: 'readonly',
        useFetch: 'readonly',
        $fetch: 'readonly',
        useRoute: 'readonly',
        useRouter: 'readonly',
        navigateTo: 'readonly',
        definePageMeta: 'readonly',
        ref: 'readonly',
        reactive: 'readonly',
        computed: 'readonly',
        watch: 'readonly',
        onMounted: 'readonly',
        onUnmounted: 'readonly',
        onBeforeUnmount: 'readonly',
        nextTick: 'readonly',
        useState: 'readonly',
        useCookie: 'readonly',
        useRuntimeConfig: 'readonly',
        getRequestURL: 'readonly',
        getQuery: 'readonly',
        getRouterParam: 'readonly',
        defineNuxtRouteMiddleware: 'readonly',
        encrypt: 'readonly',
        decrypt: 'readonly',
        signToken: 'readonly',
        verifyToken: 'readonly',
        useUi: 'readonly',
        addIndexingJob: 'readonly',
      },
      parserOptions: {
        parser: tseslint.parser,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'vue/multi-word-component-names': 'off',
      'no-undef': 'error',
    }
  },
];
