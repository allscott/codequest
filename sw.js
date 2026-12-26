// Saves the whole game in the browser so it plays with no internet.
// app.js registers this as sw.js?v=VERSION, so a new version saves a fresh copy of the game files.
const V = new URL(self.location.href).searchParams.get("v");
const APP = "cq-app-" + V;
const VENDOR = "cq-vendor-1"; // big files that rarely change: bump the number when anything in vendor/ changes
const APP_FILES = ["./", ...["css/style.css", "js/levels.js", "js/lessons.js", "js/assets.js", "js/stage-view.js", "js/scenes.js", "js/purpose.js",
  "js/minigames.js", "js/app.js", "js/py-worker.js", "py/stage.py", "py/runner.py", "py/minigames.py"].map((f) => f + "?v=" + V)];
const VENDOR_FILES = ["pyodide/pyodide.mjs", "pyodide/pyodide.asm.mjs", "pyodide/pyodide.asm.wasm", "pyodide/python_stdlib.zip", "pyodide/pyodide-lock.json",
  "codemirror/codemirror.js", "codemirror/codemirror.css", "codemirror/python.js", "codemirror/matchbrackets.js", "codemirror/closebrackets.js",
  "fonts/fonts.css", "fonts/press-start-2p-latin-400-normal.woff2", ...[500, 700, 800, 900].map((w) => `fonts/nunito-latin-${w}-normal.woff2`)].map((f) => "vendor/" + f);

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const app = await caches.open(APP), vendor = await caches.open(VENDOR);
  await app.addAll(APP_FILES.map((f) => new Request(f, { cache: "no-cache" })));
  const missing = [];
  for (const f of VENDOR_FILES) if (!(await vendor.match(f))) missing.push(f);
  await vendor.addAll(missing);
  await self.skipWaiting();
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("cq-") && k !== APP && k !== VENDOR) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(e.request.mode === "navigate" ? page(e.request) : file(e.request));
});

// The page itself: newest from the internet, or the saved one if there's no answer within 3 seconds
async function page(req) {
  const saved = await caches.match("./");
  const net = fetch(req.url, { cache: "no-cache" }); // always check for a newer version
  if (!saved) return net;
  const slow = new Promise((res) => setTimeout(res, 3000));
  const r = await Promise.race([net.catch(() => null), slow]);
  return r && r.ok ? r : saved;
}

// Everything else: saved copy first (addresses carry the version, so it's never stale)
async function file(req) {
  const saved = await caches.match(req);
  if (saved) return saved;
  try { return await fetch(req); }
  catch (err) { const old = await caches.match(req, { ignoreSearch: true }); if (old) return old; throw err; }
}
