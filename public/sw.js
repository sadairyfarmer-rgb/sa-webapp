/* SA Dairies & Feeds: service worker for the installable app (PWA).
 *
 * - Pages (HTML) always come from the network first, so rates are never old
 *   while online. A copy is kept, so a page you opened before still opens
 *   offline (with the rates from that visit) and the calculators keep working.
 * - Next.js build files (/_next/static, names change on every deploy) are kept
 *   after the first download.
 * - Small images and icons: shown from the copy, refreshed in the background.
 * - Never cached: the admin page, /api, Supabase, other sites, videos.
 *
 * Bump VERSION to drop every old copy on the next visit.
 */
const VERSION = "v2";
const PAGES = `sa-pages-${VERSION}`;
const STATIC = `sa-static-${VERSION}`;
const IMAGES = `sa-images-${VERSION}`;
const KEEP = [PAGES, STATIC, IMAGES];

// Opened once at install so the app starts offline even before any visit.
const START_PAGES = ["/ur", "/en"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => Promise.all(START_PAGES.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("sa-") && !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const neverCache = (url) =>
  url.pathname.startsWith("/api/") ||
  /^\/(ur|en)\/admin(\/|$)/.test(url.pathname) ||
  url.pathname === "/sw.js" ||
  /\.(mp4|webm|mov)$/i.test(url.pathname);

// The ?source=app marker only tells us the app opened the page; store one copy.
const pageKey = (url) => {
  const u = new URL(url.href);
  u.searchParams.delete("source");
  return u.href;
};

async function networkFirstPage(request) {
  const url = new URL(request.url);
  const cache = await caches.open(PAGES);
  try {
    const fresh = await fetch(request);
    if (fresh.ok && fresh.type === "basic") cache.put(pageKey(url), fresh.clone());
    return fresh;
  } catch {
    const saved = (await cache.match(pageKey(url))) || (await cache.match(`${url.origin}/${url.pathname.startsWith("/en") ? "en" : "ur"}`));
    if (saved) return saved;
    return new Response(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SA Dairies & Feeds</title>' +
        '<body style="font-family:system-ui,sans-serif;text-align:center;padding:3rem 1.5rem;color:#163b26">' +
        "<h1>انٹرنیٹ نہیں ہے · You are offline</h1><p>انٹرنیٹ آنے پر دوبارہ کوشش کریں۔<br>Please try again when you are back online.</p></body>",
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }
}

async function cacheFirst(request, name) {
  const cache = await caches.open(name);
  const saved = await cache.match(request);
  if (saved) return saved;
  const fresh = await fetch(request);
  if (fresh.ok && fresh.type === "basic") cache.put(request, fresh.clone());
  return fresh;
}

async function staleWhileRevalidate(request, name) {
  const cache = await caches.open(name);
  const saved = await cache.match(request);
  const refresh = fetch(request)
    .then((fresh) => {
      if (fresh.ok && fresh.type === "basic") cache.put(request, fresh.clone());
      return fresh;
    })
    .catch(() => saved);
  return saved || refresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || neverCache(url)) return;
  if (request.headers.has("range")) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC));
  } else if (request.destination === "image" || url.pathname.startsWith("/icons/")) {
    event.respondWith(staleWhileRevalidate(request, IMAGES));
  }
  // Everything else (RSC data for page changes, manifest, fonts…) goes straight to the network.
});

/* ---------- Notifications sent from the admin page (web push) ---------- */

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "SA Dairies & Feeds";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { url: data.url || "/ur" },
      tag: data.tag || undefined,
    }),
  );
});

// Tapping the notification opens its link in the app (or focuses an open window).
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "/ur", self.location.origin);
  if (target.origin !== self.location.origin) target.href = `${self.location.origin}/ur`;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if ("focus" in w && new URL(w.url).origin === target.origin) {
          w.navigate(target.href).catch(() => undefined);
          return w.focus();
        }
      }
      return self.clients.openWindow(target.href);
    }),
  );
});
