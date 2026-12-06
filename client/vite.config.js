import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [react()],
  // Assignment 4: Express serves the built app from the site root on Render,
  // so assets are served from "/" in both development and production.
  base: '/',

  // Assignment 2: the React dev server runs on 5173 and the Express API on
  // 3000. Proxying means the front end can call "/api/contacts" with no host
  // name, so the same code works in development and in production, and the
  // browser never sees a cross-origin request.
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
      '/auth': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },

  // Assignment 4: unit tests (Vitest + React Testing Library) run in jsdom.
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.js',
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/components/**', 'src/hooks/**', 'src/pages/**'],
    },
  },
}))
