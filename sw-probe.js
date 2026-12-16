// Imported first by the generated service worker (SAA-290, SAA-277, SAA-283). Not precached.
// 1) Probe requests carry saa_probe= and always reach the network (browser cache and CDN are bypassed by no-store and a unique query).
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.searchParams.has('saa_probe')) event.respondWith(fetch(event.request, { cache: 'no-store', redirect: 'manual', credentials: 'omit' }));
});
// 2) Roll call of every window of this origin, including uncontrolled ones; 3) the worker's own version (a waiting worker answers too).
self.addEventListener('message', (event) => {
  const d = event.data || {};
  const port = event.ports && event.ports[0];
  if (d.type === 'saa.version' && port) { port.postMessage({ version: self.SAA_SW_VERSION || '' }); return; }
  if (d.type === 'saa.windows' && port) {
    event.waitUntil((async () => {
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      let replied = 0;
      await Promise.all(list.map((c) => new Promise((resolve) => {
        const ch = new MessageChannel();
        const t = setTimeout(resolve, d.timeout || 2500);
        ch.port1.onmessage = (e) => { if (e.data && e.data.protocol === 1) replied++; clearTimeout(t); resolve(); };
        try { c.postMessage({ type: 'saa.ping' }, [ch.port2]); } catch (e) { clearTimeout(t); resolve(); }
      })));
      port.postMessage({ total: list.length, replied });
    })());
  }
});
