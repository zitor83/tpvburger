import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // El backend solo permite el origen http://localhost:5173 (CORS).
    // Con strictPort, si el puerto está ocupado Vite falla en vez de usar otro.
    port: 5173,
    strictPort: true,
  },
  // Pruebas con Vitest: entorno de navegador simulado (jsdom), sin backend.
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
