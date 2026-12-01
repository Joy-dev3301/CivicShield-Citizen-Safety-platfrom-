import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,          // listen on the network, not only on localhost
    allowedHosts: true,  // accept tunnel / port-forward hostnames (devtunnels, ngrok, ...)
    // The browser only ever talks to THIS server. /api and /uploads are forwarded to
    // the backend from here, so a phone opening the forwarded link never has to
    // reach "localhost:5000" (which on a phone would mean the phone itself).
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
      '/uploads': { target: 'http://localhost:5000', changeOrigin: true }
    }
  }
})
