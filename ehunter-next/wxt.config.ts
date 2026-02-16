import { defineConfig } from 'wxt'
import path from 'node:path'

export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  srcDir: 'src',
  entrypointsDir: 'entrypoints',
  manifest: {
    name: 'eHunter - Enhanced Manga Reader',
    description: 'Scroll and Book reading modes for e-hentai/exhentai/nhentai',
    version: '3.0.0',
    permissions: ['storage'],
    host_permissions: [
      '*://e-hentai.org/*',
      '*://exhentai.org/*',
      '*://nhentai.net/*',
    ],
  },
  vite: () => ({
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use "${path.resolve(__dirname, 'src/styles/_variables.scss').replace(/\\/g, '/')}" as *;\n`,
        },
      },
    },
  }),
})
