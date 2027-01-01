// Guarda os arquivos do planner no aparelho, para abrir rápido e sem internet. Os valores não passam por aqui; só nome e dia das contas, se os avisos estiverem ligados.
const V='teste-3f8f3528dc',F=["./", "antes.js", "app.css", "app.js", "exemplos.js", "local.js", "geist.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png", "caes.webp", "caes-preto.webp", "caes-dupla.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='atualiza')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('teste-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
