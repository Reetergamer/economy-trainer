'use strict';
const PREFIX = 'economy-trainer:' + self.registration.scope + ':';
const CACHE = PREFIX + '20261204-3ae23cd42c2721fe';
const BASE = new URL('./', self.location.href);
const FILES = ["./", "./index.html", "./README.html", "./manifest.webmanifest", "./icon.svg", "guides/session-10-study-guide.txt", "guides/session-5-study-guide.txt", "guides/session-6-study-guide.txt", "guides/session-7-study-guide.txt", "guides/session-8-study-guide.txt", "guides/session-9-study-guide.txt", "revision-notes/Authors and the Great Depression.txt", "revision-notes/Liberalism and neoliberalism.txt", "revision-notes/Week 4 supplement - reductionism.txt", "revision-notes/hayek-keynes-revision.txt", "revision-notes/session4-final-block.txt"].map(path => new URL(path, BASE).href);
const FILE_SET = new Set(FILES);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== BASE.origin || !url.href.startsWith(BASE.href)) return;
  if (!FILE_SET.has(url.href) && request.mode !== 'navigate') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request);
    if (saved) return saved;
    try { return await fetch(request); }
    catch (error) {
      if (request.mode === 'navigate') {
        const home = await cache.match(new URL('index.html', BASE).href);
        if (home) return home;
      }
      return Response.error();
    }
  })());
});
