
const CACHE_NAME = "cgpa-calculator-v1";

// Files to save for offline use
const FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

// Install service worker
self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES);
        })
    );

    self.skipWaiting();
});

// Activate service worker
self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(keys => {

            return Promise.all(
                keys.map(key => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );

        })
    );

    self.clients.claim();
});

// Handle requests
self.addEventListener("fetch", event => {

    const request = event.request;

    // Only handle normal page requests
    if (request.method !== "GET") {
        return;
    }

    const url = new URL(request.url);

    // Do not cache external websites
    if (url.origin !== self.location.origin) {
        return;
    }

    // Handle website pages
    if (request.mode === "navigate") {

        event.respondWith(
            fetch(request)
                .then(response => {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, copy);
                    });

                    return response;
                })
                .catch(() => {
                    return caches.match("./index.html");
                })
        );

        return;
    }

    // Handle CSS, JavaScript and images
    event.respondWith(
        caches.match(request).then(cachedFile => {

            if (cachedFile) {
                return cachedFile;
            }

            return fetch(request).then(response => {

                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, copy);
                    });
                }

                return response;
            });

        })
    );

});
