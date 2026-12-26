// Public, same-origin application files only. User records stay in localStorage.
const CACHE = "frostshield-shell-v1";
const icons = ["/manifest.webmanifest", "/icon.svg", "/icon-192.png", "/icon-512.png"];

function isChunk(url) {
  return url.origin === self.location.origin &&
    url.pathname.startsWith("/_next/static/") && /\.(css|js)$/.test(url.pathname);
}

async function cacheShell(response) {
  if (!response.ok || response.redirected || !response.headers.get("content-type")?.includes("text/html")) {
    throw new Error("Expected the public FrostShield shell");
  }
  const html = await response.clone().text();
  const chunks = new Set();
  for (const [, path] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
    const url = new URL(path.replaceAll("&amp;", "&"), self.location.origin);
    if (isChunk(url)) chunks.add(url.href);
  }
  if (!chunks.size || !html.includes("FrostShield")) throw new Error("Missing shell assets");

  // Commit HTML last so a partial update cannot replace a working offline page.
  const cache = await caches.open(CACHE);
  const missing = [];
  for (const url of chunks) {
    if (!(await cache.match(url))) missing.push(url);
  }
  if (missing.length) await cache.addAll(missing);
  await cache.put("/", response);
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(icons);
    await cacheShell(await fetch("/", { cache: "reload" }));
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("frostshield-shell-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && url.pathname === "/") {
    const network = fetch(request, { signal: AbortSignal.timeout(8000) });
    // Only the canonical navigation can refresh the cached static document.
    if (!url.search) {
      event.waitUntil(network.then(response => cacheShell(response.clone())).catch(() => {
        // Retain the previous shell on network, validation or storage failure.
      }));
    }
    event.respondWith((async () => {
      const response = await network.catch(() => undefined);
      if (response?.ok) return response;
      const cached = await (await caches.open(CACHE)).match("/");
      return cached || response || Response.error();
    })());
  } else if (isChunk(url) || icons.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request)) || fetch(request);
    })());
  }
});
