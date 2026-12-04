import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Tailwind is only used by the Admin Dashboard & Employees module (see src/styles/person2.css)
  plugins: [react(), tailwindcss()],
})
