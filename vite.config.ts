import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    // Lets an error report say which deployment it came from.
    __APP_RELEASE__: JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA ?? ''),
    __APP_ENVIRONMENT__: JSON.stringify(process.env.VERCEL_ENV ?? 'local'),
  },
  build: {
    // Sentry reads these to show our own code in error reports. The repository is public, so they reveal nothing new.
    sourcemap: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3002,
  },
});
