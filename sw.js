const CACHE_PREFIX = 'shuoyue-web-';
const CACHE_VERSION = CACHE_PREFIX + 'pck16683704';
const PRECACHE = [
	'./',
	'index.html',
	'index.js',
	'index.wasm',
	'index.pck',
	'index.icon.png',
	'index.apple-touch-icon.png',
	'manifest.webmanifest',
	'index.audio.worklet.js',
	'index.audio.position.worklet.js'
];

self.addEventListener('install', function (event) {
	event.waitUntil(
		caches.open(CACHE_VERSION).then(function (cache) {
			return Promise.all(PRECACHE.map(function (url) {
				return cache.add(url).catch(function () {
					return null;
				});
			}));
		}).then(function () {
			return self.skipWaiting();
		})
	);
});

self.addEventListener('activate', function (event) {
	event.waitUntil(
		caches.keys().then(function (keys) {
			return Promise.all(keys.map(function (key) {
				if (key !== CACHE_VERSION && key.indexOf(CACHE_PREFIX) === 0) {
					return caches.delete(key);
				}
				return null;
			}));
		}).then(function () {
			return self.clients.claim();
		})
	);
});

self.addEventListener('fetch', function (event) {
	const request = event.request;
	if (request.method !== 'GET') {
		return;
	}
	const url = new URL(request.url);
	if (url.origin !== self.location.origin) {
		return;
	}
	event.respondWith(
		caches.match(request).then(function (cached) {
			if (cached) {
				return cached;
			}
			return fetch(request).then(function (response) {
				if (response && response.ok && response.type === 'basic') {
					const copy = response.clone();
					caches.open(CACHE_VERSION).then(function (cache) {
						cache.put(request, copy);
					});
				}
				return response;
			});
		})
	);
});
