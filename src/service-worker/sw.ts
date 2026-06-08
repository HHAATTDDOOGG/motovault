/// <reference lib="webworker" />
import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching'
import { registerRoute, NavigationRoute } from 'workbox-routing'
import { NetworkFirst, CacheFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'

declare const self: ServiceWorkerGlobalScope

// Precache all build assets injected by Vite PWA plugin
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// ── Navigation: serve cached index.html for all app routes ──────────────────
registerRoute(
  new NavigationRoute(
    new NetworkFirst({
      cacheName: 'navigation',
      plugins: [
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({ maxEntries: 1, maxAgeSeconds: 60 * 60 * 24 }),
      ],
      networkTimeoutSeconds: 5,
    })
  )
)

// ── Supabase API: Network-first ──────────────────────────────────────────────
registerRoute(
  ({ url }) => url.hostname.includes('supabase.co'),
  new NetworkFirst({
    cacheName: 'supabase-api',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 }),
    ],
    networkTimeoutSeconds: 10,
  })
)

// ── Static assets: Cache-first ───────────────────────────────────────────────
registerRoute(
  ({ request }) =>
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'worker',
  new CacheFirst({
    cacheName: 'static-assets',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 }),
    ],
  })
)

// ── Images: Stale-while-revalidate ──────────────────────────────────────────
registerRoute(
  ({ request }) => request.destination === 'image',
  new StaleWhileRevalidate({
    cacheName: 'images',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 }),
    ],
  })
)

// ── Push Notifications ───────────────────────────────────────────────────────
self.addEventListener('push', (event: PushEvent) => {
  if (!event.data) return

  let data: {
    title: string
    body: string
    icon?: string
    badge?: string
    tag?: string
    data?: { url: string }
    requireInteraction?: boolean
  }

  try {
    data = event.data.json()
  } catch {
    data = {
      title: 'MotoVault',
      body: event.data.text(),
    }
  }

  const options: NotificationOptions = {
    body:               data.body,
    icon:               data.icon  ?? '/icons/icon-192.png',
    badge:              data.badge ?? '/icons/icon-96.png',
    tag:                data.tag   ?? 'motovault',
    data:               data.data  ?? { url: '/' },
    requireInteraction: data.requireInteraction ?? false,
    silent:             false,
  }

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  )
})

// ── Notification Click ───────────────────────────────────────────────────────
self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close()

  const url = (event.notification.data as { url?: string })?.url ?? '/'

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(clients => {
        // If app is already open, focus it and navigate
        for (const client of clients) {
          if ('focus' in client) {
            client.focus()
            if ('navigate' in client) {
              (client as WindowClient).navigate(url)
            }
            return
          }
        }
        // Otherwise open a new window
        if (self.clients.openWindow) {
          return self.clients.openWindow(url)
        }
      })
  )
})

// ── Background Sync (skip-waiting on new SW) ────────────────────────────────
self.addEventListener('message', (event: ExtendableMessageEvent) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
