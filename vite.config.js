import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/studytime-app/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png'],
      workbox: {
        navigateFallbackDenylist: [/^\/\.well-known\//],
      },
      manifest: {
        name: 'StudyTime',
        short_name: 'StudyTime',
        description: 'A free daily goal & focus countdown app - Study Time Gift For UOKCOM.',
        theme_color: '#4F46E5',
        background_color: '#1E1B4B',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/studytime-app/',
        scope: '/studytime-app/',
        icons: [
          {
            src: '/studytime-app/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/studytime-app/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
