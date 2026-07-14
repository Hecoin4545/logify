import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    exclude: ['@vercel/analytics/next'],
  },
  build: {
    rollupOptions: {
      external: ['next/navigation', 'next/navigation.js'],
    },
  },
})
