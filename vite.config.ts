import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    minify: 'terser'
  },
  server: {
    port: 3000,
    open: false
  },
  preview: {
    port: 4173
  }
})
