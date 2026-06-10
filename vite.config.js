// Vite configuration file – controls dev server and build settings
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // Enable React Fast Refresh and JSX support
  plugins: [react()],
  
  // Development server configuration
  server: {
    port: 5173,           // Default port for React dev server
    // Proxy API requests to Flask backend (to avoid CORS issues)
    proxy: {
      '/api': {
        target: 'http://localhost:5000',  // Flask backend URL
        changeOrigin: true,               // Fixes virtual hosted sites
        // Optional: rewrite path if needed
        // rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  },
  
  // Production build configuration
  build: {
    // When deploying with Flask, output to backend's static folder
    // outDir: '../backend/static',   // UNCOMMENT for Flask integration
    // Empty the output directory before building
    emptyOutDir: true,
    // Generate source maps for easier debugging (optional)
    sourcemap: true,
  },
  
  // Base public path when serving – adjust if Flask serves from subdirectory
  // base: '/',   // Keep as '/' for root, change to '/app/' if needed
})