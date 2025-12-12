/* eslint-disable @typescript-eslint/no-var-requires */

module.exports = {
  root: true,
  env: {
    es2021: true,
  },
  ignorePatterns: [
    '**/node_modules/**',
    '**/dist/**',
    '**/build/**',
    '**/coverage/**',
    '**/.vite/**',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  plugins: ['@typescript-eslint', 'import'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
    'prettier',
  ],
  settings: {
    react: {
      version: 'detect',
    },
    'import/resolver': {
      typescript: {
        project: ['./frontend/tsconfig.json', './backend/tsconfig.json'],
      },
    },
  },
  rules: {
    'import/first': 'error',
    'import/newline-after-import': 'error',
    'import/no-duplicates': 'error',
  },
  overrides: [
    {
      files: ['**/*.cjs'],
      env: {
        node: true,
      },
      parserOptions: {
        sourceType: 'script',
      },
    },
    {
      files: ['frontend/**/*.{ts,tsx}'],
      env: {
        browser: true,
      },
      settings: {
        tailwindcss: {
          config: 'frontend/tailwind.config.ts',
        },
      },
      plugins: ['react', 'react-hooks', 'react-refresh', 'tailwindcss'],
      extends: [
        'plugin:react/recommended',
        'plugin:react-hooks/recommended',
        'plugin:tailwindcss/recommended',
        'prettier',
      ],
      rules: {
        'react/react-in-jsx-scope': 'off',
        'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      },
    },
    {
      files: ['backend/**/*.{ts}'],
      env: {
        node: true,
      },
    },
    {
      files: ['backend/**/*.{test,spec}.ts'],
      plugins: ['jest'],
      extends: ['plugin:jest/recommended', 'prettier'],
      env: {
        jest: true,
        node: true,
      },
    },
  ],
}
