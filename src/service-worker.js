import { self } from '$app/service-worker';
import { version } from '$app/env';
import { immutable, assets } from '$app/manifest';
import { resolve } from '$app/paths';

// Unique cache name for this deployment
const CACHE = `cache-${version}`;

// Paths of everything we want available offline
const ASSETS = [
    resolve('/'), // the app page itself
    ...immutable.map((asset) => resolve(asset.path)), // built JS/CSS
    ...assets.map((asset) => resolve(asset.path)) // everything in /static
];

self.addEventListener('install', (event) => {
    async function addFilesToCache() {
        const cache = await caches.open(CACHE);
        await cache.addAll(ASSETS);
    }

    event.waitUntil(addFilesToCache());
});

self.addEventListener('activate', (event) => {
    async function deleteOldCaches() {
        for (const key of await caches.keys()) {
            if (key !== CACHE) await caches.delete(key);
        }
    }

    event.waitUntil(deleteOldCaches());
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    async function respond() {
        const url = new URL(event.request.url);
        const cache = await caches.open(CACHE);

        // Precached files are served straight from the cache
        if (ASSETS.includes(url.pathname)) {
            const response = await cache.match(url.pathname);
            if (response) return response;
        }

        // Everything else: network first, cache as a fallback
        try {
            const response = await fetch(event.request);

            if (response.status === 200) {
                void cache.put(event.request, response.clone());
            }

            return response;
        } catch (error) {
            const response = await cache.match(event.request);
            if (response) return response;
            throw error;
        }
    }

    event.respondWith(respond());
});
