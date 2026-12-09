import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/enigma/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'ÉNIGMA — Laboratoire d’énigmes',
        short_name: 'ÉNIGMA',
        description: 'Laboratoire local de résolution d’énigmes',
        theme_color: '#101522',
        background_color: '#101522',
        display: 'standalone',
        start_url: '/enigma/',
        scope: '/enigma/',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
      },
      workbox: {
        navigateFallback: 'index.html',
        globPatterns: ['**/*.{js,css,html,svg,webmanifest}']
      }
    })
  ]
})