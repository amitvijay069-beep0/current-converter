const CACHE_NAME = "current-converter-v1";

const APP_FILES = [
    "./",
    "./index.html"
];

// INSTALL: SAVE APP FILES
self.addEventListener("install", function(event) {

    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(APP_FILES);
        })
    );

    self.skipWaiting();
});

// ACTIVATE: REMOVE OLD CACHE
self.addEventListener("activate", function(event) {

    event.waitUntil(
        caches.keys().then(function(keys) {

            return Promise.all(
                keys
                .filter(function(key) {
                    return key !== CACHE_NAME;
                })
                .map(function(key) {
                    return caches.delete(key);
                })
            );

        })
    );

    self.clients.claim();
});

// FETCH: LOAD SAVED FILES WHEN OFFLINE
self.addEventListener("fetch", function(event) {

    if (event.request.method !== "GET") {
        return;
    }

    if (event.request.mode === "navigate") {

        event.respondWith(
            fetch(event.request).then(function(response) {

                if (response.ok) {
                    const copy = response.clone();

                    event.waitUntil(
                        caches.open(CACHE_NAME).then(
                            function(cache) {
                                return cache.put(
                                    "./index.html",
                                    copy
                                );
                            }
                        )
                    );
                }

                return response;

            }).catch(function() {

                return caches.match("./index.html");

            })
        );

    }
});
