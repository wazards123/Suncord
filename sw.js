const version='sunny-tools-367a26b77a6a5003', files=["index.html","style.css","app.js","icon.png","app.webmanifest","LICENSE.txt"];
// Only serve the public application shell. Never store user input.
const base = self.registration.scope;
const urls = files.map(f => new URL(f,base).href);
self.addEventListener("install", e => e.waitUntil(caches.open(version).then(c => c.addAll(urls))));
self.addEventListener("activate", e => e.waitUntil((async () => {
    for(const k of await caches.keys()) if(k.startsWith("sunny-tools-") && k!==version) await caches.delete(k);
    await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
    const u = new URL(e.request.url);
    u.search = "";
    u.hash = "";
    if(e.request.method!=="GET") return;
    const url = u.href===base ? urls[0] : u.href;
    if(urls.includes(url)) e.respondWith(caches.open(version).then(async c => await c.match(url) || fetch(e.request)));
});
