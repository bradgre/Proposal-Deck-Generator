import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages publishes this repo at /Proposal-Deck-Generator/. Local dev leaves the
// variable unset and stays at the site root.
const pagesBase = process.env.VITE_BASE_PATH?.trim()
const base = pagesBase
  ? pagesBase.endsWith('/')
    ? pagesBase
    : `${pagesBase}/`
  : '/'

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
})
