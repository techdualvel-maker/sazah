// The /demo version of the website: its own app, its own build, written to dist/demo.
// The main website's build does not know about it. Run with `npm run dev:demo`.
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  root: here('.'),
  base: '/demo/',
  plugins: [react()],
  build: { outDir: here('../dist/demo'), emptyOutDir: true },
  server: {
    port: 5174,
    fs: { allow: [here('..')] }, // the logo, wording and products are shared with the main site
    proxy: { '/api': 'http://localhost:8080', '/uploads': 'http://localhost:8080' },
  },
})
