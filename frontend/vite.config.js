import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Vendor chunks
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('router')) {
              return 'vendor-react'
            }
            if (id.includes('framer-motion') || id.includes('recharts')) {
              return 'vendor-ui'
            }
            return 'vendor-other'
          }
          
          // Feature-based chunks
          if (id.includes('pages/Client')) {
            return 'clients-feature'
          }
          if (id.includes('pages/Strateg')) {
            return 'strategy-feature'
          }
          if (id.includes('pages/Calendar') || id.includes('pages/Caption') || id.includes('pages/Pitch')) {
            return 'content-feature'
          }
          if (id.includes('pages/Report') || id.includes('pages/Trend') || id.includes('pages/Deliverable')) {
            return 'analytics-feature'
          }
          if (id.includes('pages/Setting') || id.includes('pages/Team')) {
            return 'admin-feature'
          }
          if (id.includes('pages/Login') || id.includes('pages/Signup')) {
            return 'auth-feature'
          }
          if (id.includes('layout')) {
            return 'layout-feature'
          }
        }
      }
    }
  }
})
