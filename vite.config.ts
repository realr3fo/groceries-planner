import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          firestore: ['firebase/firestore'],
        },
      },
    },
  },
  plugins: [
    react(),
    {
      name: 'groceries-offline-shell',
      apply: 'build',
      generateBundle(_options, bundle) {
        const assets = ['/', '/basket.svg', '/manifest.webmanifest', ...Object.keys(bundle).map(file => '/' + file)]
        // Vite's output names change with the content of the application bundle.
        const version = assets.join('|')
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `
const cacheName = ${JSON.stringify('groceries-shell:' + version)};
const files = ${JSON.stringify(assets)};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('groceries-shell:') && key !== cacheName)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    // Serve HTML from the same release as the controlling worker's assets.
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match('/') || fetch(event.request)));
  } else {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(event.request, { ignoreVary: true }) || fetch(event.request)));
  }
});`,
        })
      },
    },
  ],
})
