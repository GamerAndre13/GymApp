import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // A app usa SQLite nativo; nos testes corre um SQLite em memória com a
      // mesma API síncrona (node:sqlite).
      'expo-sqlite': fileURLToPath(new URL('./tests/mocks/expo-sqlite.ts', import.meta.url)),
      'expo-crypto': fileURLToPath(new URL('./tests/mocks/expo-crypto.ts', import.meta.url)),
      '@': root,
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
