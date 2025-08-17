import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        // absolute paths so Rollup can find them
        background: resolve(__dirname, 'src/background.js'),
        content: resolve(__dirname, 'src/content-script.jsx'),
        popup: resolve(__dirname, 'index.html'),  // popup HTML entry
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === 'background') return 'background.js'
          if (chunk.name === 'content') return 'content.js'
          if (chunk.name === 'popup') return 'popup.js'
          return '[name].js'
        },
        chunkFileNames: 'chunks/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
    sourcemap: false,
    emptyOutDir: true,
  },
  publicDir: 'public',
})
