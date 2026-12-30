// The proposed gold-logo design. Its page becomes dist/gold.html, which server/app.php shows at /demo.
// See package.json for the order. Run with `npm run dev:demo`.
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  root: here('.'),
  publicDir: here('../public'), // silk and products, shared with the first design
  plugins: [react()],
  build: { outDir: here('../dist'), emptyOutDir: false, copyPublicDir: false },
  server: {
    port: 5175,
    fs: { allow: [here('..')] },
    proxy: { '/api': 'http://localhost:8080', '/uploads': 'http://localhost:8080' },
  },
})
