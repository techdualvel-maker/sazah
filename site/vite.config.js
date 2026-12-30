// The previous design, kept at /demo. Its page becomes dist/previous.html, and the live design (demo/)
// shares some of its parts. See package.json for the order. Run with `npm run dev:demo`.
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  root: here('.'),
  plugins: [react()],
  build: { outDir: here('../dist'), emptyOutDir: false },
  server: {
    port: 5175,
    fs: { allow: [here('..')] }, // the logo, wording and products are shared with the first design
    proxy: { '/api': 'http://localhost:8080', '/uploads': 'http://localhost:8080' },
  },
})
