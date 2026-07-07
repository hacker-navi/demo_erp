import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
// This file configures the Vite build tool for our React app.

export default defineConfig({
  plugins: [react()],
  
  // Proxy API requests to the backend during development.
  // When frontend calls /api/v1/..., Vite forwards it to localhost:8000.
  // This avoids CORS issues in development.
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      }
    }
  },
  
  // Path aliases for cleaner imports.
  // Instead of: import X from '../../components/X'
  // You can use: import X from '@/components/X'
  resolve: {
    alias: {
      '@': '/src'
    }
  }
})
