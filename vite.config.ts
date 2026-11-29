import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const host = process.env.HOST ?? '127.0.0.1'
const port = Number(process.env.PORT) || 5173

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host, port, strictPort: true },
  preview: { host, port, strictPort: true },
})
