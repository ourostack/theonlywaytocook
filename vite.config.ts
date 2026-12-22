import { defineConfig } from 'vite'

// 404.html is what the Worker's assets serve for an address the site doesn't have (wrangler.jsonc).
export default defineConfig({ build: { rollupOptions: { input: ['index.html', '404.html'] } } })
