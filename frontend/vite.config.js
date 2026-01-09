import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Crucial: Allows the iframe to connect
    host: true, 
    port: 5173,
  }
})