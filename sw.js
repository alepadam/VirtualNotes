/* notewithliqi service worker
   - vendor libraries and icons: cache first (their file names change when their content does)
   - pages, shared engine and subject files: network first, cached copy when offline
   - Google Fonts: cached, refreshed in the background
   A new worker takes over immediately; because everything that changes is fetched network-first,
   a page never mixes an old engine with new content. */
const STATIC = "nlq-static-658373bd54";
const PAGES = "nlq-pages-73cc574395";
const FONTS = "nlq-fonts";
const STATIC_FILES = ["vendor/three-r128.min.js", "vendor/alasql-4.4.0.min.js", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
const PAGE_FILES = ["./", "shared/core.css", "shared/core.js", "manifest.webmanifest", "shared/home/game.css", "shared/home/art.js", "shared/home/game.js", "shared/home/cat.json", "shared/notes/notes.css", "shared/notes/site.css", "shared/notes/scenes.js", "shared/notes/notes.js", "shared/notes/site.js", "big-data/", "big-data/home.css", "big-data/home.js", "big-data/search.json", "big-data/common/big-data.css", "big-data/common/big-data.js", "big-data/chapter-1/", "big-data/chapter-1/chapter.js", "big-data/chapter-2/", "big-data/chapter-2/chapter.js", "big-data/chapter-3/", "big-data/chapter-3/chapter.js", "big-data/chapter-3/hiveql.js", "big-data/chapter-4/", "big-data/chapter-4/chapter.js", "big-data/chapter-5/", "big-data/chapter-5/chapter.js", "big-data/chapter-5/hbase-shell.js", "big-data/chapter-6/", "big-data/chapter-6/chapter.js", "big-data/practice/", "big-data/practice/data.js", "big-data/practice/page.css", "big-data/practice/practice.js", "data-viz/", "data-viz/home.css", "data-viz/home.js", "data-viz/search.json", "data-viz/common/dataset.js", "data-viz/common/labkit.css", "data-viz/common/labkit.js", "data-viz/common/viz.js", "data-viz/chapter-1/", "data-viz/chapter-1/chapter.css", "data-viz/chapter-1/chapter.js", "data-viz/chapter-2/", "data-viz/chapter-2/chapter.css", "data-viz/chapter-2/chapter.js", "data-viz/chapter-2/engine.js", "data-viz/chapter-3/", "data-viz/chapter-3/chapter.css", "data-viz/chapter-3/chapter.js", "data-viz/chapter-3/orders.js", "data-viz/chapter-4/", "data-viz/chapter-4/chapter.css", "data-viz/chapter-4/chapter.js", "data-viz/chapter-5/", "data-viz/chapter-5/chapter.css", "data-viz/chapter-5/chapter.js", "data-viz/chapter-6/", "data-viz/chapter-6/chapter.css", "data-viz/chapter-6/chapter.js", "data-viz/chapter-6/glyphs.js", "data-viz/chapter-7/", "data-viz/chapter-7/chapter.css", "data-viz/chapter-7/chapter.js", "data-viz/chapter-8/", "data-viz/chapter-8/chapter.css", "data-viz/chapter-8/chapter.js", "data-viz/sql-lab/", "data-viz/sql-lab/page.css", "data-viz/sql-lab/page.js", "data-viz/sql-lab/sqllab.js", "data-viz/excel-lab/", "data-viz/excel-lab/excel.js", "data-viz/excel-lab/page.css", "data-viz/excel-lab/page.js", "data-viz/excel-lab/practice-workbook.xlsx", "data-viz/tableau/", "data-viz/tableau/page.css", "data-viz/tableau/page.js", "data-viz/tableau/tableau-step-by-step.pdf", "data-viz/practice/", "data-viz/practice/data.js", "data-viz/practice/page.css", "data-viz/practice/page.js", "data-viz/practice/practice.js", "personal-finance/", "personal-finance/home.css", "personal-finance/home.js", "personal-finance/search.json", "personal-finance/common/compat.js", "personal-finance/common/fin.css", "personal-finance/common/games.js", "personal-finance/common/labs-1-3.js", "personal-finance/common/labs-4-6.js", "personal-finance/common/labs-7-11.js", "personal-finance/common/practice.js", "personal-finance/common/scenes.js", "personal-finance/common/viz.js", "personal-finance/chapter-1/", "personal-finance/chapter-1/chapter.js", "personal-finance/chapter-2/", "personal-finance/chapter-2/chapter.js", "personal-finance/chapter-3/", "personal-finance/chapter-3/chapter.js", "personal-finance/chapter-4/", "personal-finance/chapter-4/chapter.js", "personal-finance/chapter-5/", "personal-finance/chapter-5/chapter.js", "personal-finance/chapter-6/", "personal-finance/chapter-6/chapter.js", "personal-finance/chapter-7/", "personal-finance/chapter-7/chapter.js", "personal-finance/chapter-8/", "personal-finance/chapter-8/chapter.js", "personal-finance/chapter-9/", "personal-finance/chapter-9/chapter.js", "personal-finance/chapter-10/", "personal-finance/chapter-10/chapter.js", "personal-finance/chapter-11/", "personal-finance/chapter-11/chapter.js", "personal-finance/problem-gym/", "personal-finance/problem-gym/gym.js", "personal-finance/problem-gym/page.js", "personal-finance/practice/", "personal-finance/practice/data.js", "personal-finance/practice/page.js", "data-mining/", "data-mining/home.css", "data-mining/home.js", "data-mining/search.json", "data-mining/common/labkit.js", "data-mining/common/labs.css", "data-mining/common/scenes.js", "data-mining/chapter-1/", "data-mining/chapter-1/chapter.css", "data-mining/chapter-1/chapter.js", "data-mining/chapter-2/", "data-mining/chapter-2/chapter.css", "data-mining/chapter-2/chapter.js", "data-mining/chapter-3/", "data-mining/chapter-3/chapter.css", "data-mining/chapter-3/chapter.js", "data-mining/chapter-4/", "data-mining/chapter-4/chapter.css", "data-mining/chapter-4/chapter.js", "data-mining/chapter-5/", "data-mining/chapter-5/chapter.css", "data-mining/chapter-5/chapter.js", "data-mining/chapter-6/", "data-mining/chapter-6/chapter.css", "data-mining/chapter-6/chapter.js", "data-mining/chapter-7/", "data-mining/chapter-7/chapter.css", "data-mining/chapter-7/chapter.js", "data-mining/chapter-8/", "data-mining/chapter-8/chapter.css", "data-mining/chapter-8/chapter.js", "data-mining/chapter-9/", "data-mining/chapter-9/chapter.css", "data-mining/chapter-9/chapter.js", "data-mining/chapter-10/", "data-mining/chapter-10/chapter.css", "data-mining/chapter-10/chapter.js", "data-mining/chapter-11/", "data-mining/chapter-11/chapter.css", "data-mining/chapter-11/chapter.js", "data-mining/chapter-12/", "data-mining/chapter-12/chapter.css", "data-mining/chapter-12/chapter.js", "data-mining/practice/", "data-mining/practice/data.js", "data-mining/practice/page.css", "data-mining/practice/page.js", "data-mining/midterm/", "data-mining/midterm/data.js", "data-mining/midterm/page.css", "data-mining/midterm/page.js", "data-mining/situations/", "data-mining/situations/page.css", "data-mining/situations/page.js", "data-mining/coding/", "data-mining/coding/code-data.js", "data-mining/coding/page.css", "data-mining/coding/page.js", "data-mining/coding/t-dbscan-1.png", "data-mining/coding/t-dbscan-2.png", "data-mining/coding/t-miss-10-0.png", "data-mining/coding/t-miss-9-0.png", "data-mining/coding/t-tree-1.png", "data-mining/calculations/", "data-mining/calculations/page.css", "data-mining/calculations/page.js"];
const SUBJECT_DIRS = ["big-data/", "data-viz/", "personal-finance/", "data-mining/"];

self.addEventListener("install", e => {
  e.waitUntil(Promise.all([
    caches.open(STATIC).then(c => c.addAll(STATIC_FILES)),
    caches.open(PAGES).then(c => c.addAll(PAGE_FILES.map(u => new Request(u, { cache: "no-cache" }))))
  ]).then(() => self.skipWaiting()));
});
self.addEventListener("message", e => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== STATIC && k !== PAGES && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const scope = new URL(self.registration.scope);
// one cache key per page: /big-data/index.html and /big-data/ are the same page; query and hash ignored
function keyOf(url) {
  const u = new URL(url); u.hash = ""; u.search = "";
  if (u.pathname.endsWith("/index.html")) u.pathname = u.pathname.slice(0, -10);
  return u.href;
}
async function fromNetwork(req, ms) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(req, { signal: ctl.signal }); } finally { clearTimeout(t); }
}
async function networkFirst(req, isPage) {
  const cache = await caches.open(PAGES), key = keyOf(req.url);
  try {
    const res = await fromNetwork(req, isPage ? 4000 : 6000);
    if (res.ok && res.type === "basic" && !res.redirected) cache.put(key, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(key) || await caches.match(key);
    if (hit) return hit;
    if (isPage) {  // offline and never opened: fall back to that subject's home, then the hub
      const p = new URL(key).pathname, dir = SUBJECT_DIRS.find(d => p.startsWith(new URL(d, scope).pathname));
      return (dir && await cache.match(new URL(dir, scope).href)) || await cache.match(scope.href) || Response.error();
    }
    return Response.error();
  }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    const rel = url.pathname.slice(scope.pathname.length);
    if (rel.startsWith("vendor/") || rel.startsWith("icons/")) {
      e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(STATIC).then(c => c.put(req, copy)); }
        return res;
      })));
      return;
    }
    if (rel === "sw.js") return;
    e.respondWith(networkFirst(req, req.mode === "navigate"));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});
