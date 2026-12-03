import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
export default defineConfig(({ command, mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@identity': fileURLToPath(
        new URL(
          command === 'serve' && mode === 'acceptance'
            ? './tests/acceptance/support/session.ts'
            : './src/app/shared/infrastructure/entra-session.ts',
          import.meta.url,
        ),
      ),
    },
  },
  server: {
    port: 4200,
    strictPort: true,
    proxy: {
      '/api/v1': process.env.REPORTING_API_ORIGIN || 'http://127.0.0.1:8080',
    },
  },
}));
