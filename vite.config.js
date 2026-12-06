import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// أثناء التطوير: طلبات /api تروح لنظام هيدروجين الحالي
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': { target: 'https://hydrogenn-iq.com', changeOrigin: true, secure: true }
    }
  }
})
