// Service Worker for Card Swiper PWA
const CACHE_NAME = 'card-swiper-v1';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json',
    '/icons/icon.svg'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => name !== CACHE_NAME)
                        .map((name) => caches.delete(name))
                );
            })
            .then(() => self.clients.claim())
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Handle image requests with cache-first strategy
    if (url.hostname === 'picsum.photos') {
        event.respondWith(
            caches.open(CACHE_NAME)
                .then((cache) => {
                    return cache.match(request)
                        .then((cachedResponse) => {
                            if (cachedResponse) {
                                return cachedResponse;
                            }
                            
                            return fetch(request)
                                .then((networkResponse) => {
                                    // Clone the response before caching
                                    cache.put(request, networkResponse.clone());
                                    return networkResponse;
                                })
                                .catch(() => {
                                    // Return a placeholder if offline and not cached
                                    return new Response(
                                        `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
                                            <rect fill="#1a1a2e" width="400" height="500"/>
                                            <text fill="#e94560" font-family="sans-serif" font-size="48" x="50%" y="50%" text-anchor="middle" dy=".3em">Offline</text>
                                        </svg>`,
                                        { 
                                            headers: { 'Content-Type': 'image/svg+xml' }
                                        }
                                    );
                                });
                        });
                })
        );
        return;
    }

    // Handle static assets with cache-first strategy
    event.respondWith(
        caches.match(request)
            .then((cachedResponse) => {
                if (cachedResponse) {
                    return cachedResponse;
                }
                
                return fetch(request)
                    .then((networkResponse) => {
                        // Don't cache non-GET requests or external resources
                        if (request.method !== 'GET' || !url.origin.includes(self.location.origin)) {
                            return networkResponse;
                        }
                        
                        // Clone and cache the response
                        const responseToCache = networkResponse.clone();
                        caches.open(CACHE_NAME)
                            .then((cache) => cache.put(request, responseToCache));
                        
                        return networkResponse;
                    })
                    .catch(() => {
                        // Return offline page for navigation requests
                        if (request.mode === 'navigate') {
                            return caches.match('/index.html');
                        }
                        return new Response('Offline', { status: 503 });
                    });
            })
    );
});

