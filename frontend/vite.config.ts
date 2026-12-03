import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // El backend solo permite el origen http://localhost:5173 (CORS).
    // Con strictPort, si el puerto está ocupado Vite falla en vez de usar otro.
    port: 5173,
    strictPort: true,
  },
})
