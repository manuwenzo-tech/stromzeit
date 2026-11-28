/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SMARD does not reliably send CORS headers, so the browser talks to `/smard/*`
// and the dev server (and vercel.json in production) forwards it to smard.de.
const smardProxy = {
  '/smard': {
    target: 'https://www.smard.de',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/smard/, '/app'),
  },
};

export default defineConfig({
  plugins: [react()],
  server: { proxy: smardProxy },
  preview: { proxy: smardProxy },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/vite-env.d.ts'],
    },
  },
});
