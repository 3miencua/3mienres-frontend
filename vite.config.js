import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

// Khi chưa có VITE_R2_PUBLIC_URL, dev server phục vụ bộ hình trong docs/redesign/assets dưới đường /r2-dev
// (cùng cấu trúc key như trên R2). Chỉ chạy lúc `vite` dev, bản build không chứa hình.
const ASSET_DIR = fileURLToPath(new URL('../docs/redesign/assets', import.meta.url))
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.json': 'application/json' }

const r2DevAssets = () => ({
  name: 'r2-dev-assets',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/r2-dev', (req, res, next) => {
      const rel = decodeURIComponent((req.url || '/').split('?')[0])
      const file = path.normalize(path.join(ASSET_DIR, rel))
      if (!file.startsWith(ASSET_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return next()
      res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream')
      res.setHeader('Cache-Control', 'public, max-age=3600')
      fs.createReadStream(file).pipe(res)
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), r2DevAssets()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.js'],
  },
})
