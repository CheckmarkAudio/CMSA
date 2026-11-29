import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Browsers (Chrome especially) refuse <script type="module"> and crossorigin assets on file://.
// So the production build is a classic IIFE bundle and the tags are rewritten to plain ones.
const fileProtocolFriendly = (): Plugin => ({
  name: 'file-protocol-friendly',
  enforce: 'post',
  transformIndexHtml(html) {
    return html
      .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '')
      .replace(/<link rel="stylesheet" crossorigin /g, '<link rel="stylesheet" ')
      .replace('</body>', (m) => { const src = (html.match(/<script type="module" crossorigin src="([^"]+)"/) ?? [])[1]; return (src ? `<script defer src="${src}"></script>\n  ` : '') + m })
  },
})

// base './' so the built site opens straight from a local file (file://)
export default defineConfig({
  base: './',
  plugins: [react(), fileProtocolFriendly()],
  build: {
    outDir: 'prototype-site', emptyOutDir: true, assetsDir: 'assets', modulePreload: false, cssCodeSplit: false,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } },
  },
})
