// Guarda os arquivos do planner no aparelho, para abrir rápido e sem internet. Os valores não passam por aqui; só nome e dia das contas, se os avisos estiverem ligados.
const V='planner-7698bc5f33',F=["./", "antes.js", "app.css", "app.js", "cloud.js", "config.js", "jakarta.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='atualiza')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('planner-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
// Avisos de vencimento: a página deixa a lista pronta em AV; aqui só se olha a data e avisa, uma vez por conta e dia.
const AV='avisos-planner',dia=n=>{const d=new Date;d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
async function avisa(){
  if(!await caches.has(AV)||Notification.permission!=='granted')return;let foi=0;
  const c=await caches.open(AV),le=async(k,v)=>{const r=await c.match(k);return r?r.json():v},poe=(k,v)=>c.put(k,new Response(JSON.stringify(v)));
  await poe('./__visto',Date.now());const h=new Date().getHours();if(h<7||h>21)return;
  const L=await le('./__contas',[]),E=await le('./__enviados',{}),hj=dia(0),am=dia(1),nv=(p,f)=>L.filter(x=>!x.l&&f(x)&&!E[p+x.k]);
  const G=[['h',nv('h',x=>x.d===hj),'Vence hoje'],['a',nv('a',x=>x.d===am),'Vence amanhã'],['h',nv('h',x=>x.d<hj&&x.d>=dia(-3)),'Em atraso']];
  for(const[i,[p,l,tit]]of G.entries()){if(!l.length)continue;foi++;const e=l.some(x=>x.e);
    await self.registration.showNotification(tit,{body:l.map(x=>x.t).join(', ')+(e?'. Toque para confirmar o valor.':''),icon:'icon-192.png',badge:'badge.png',tag:'venc-'+hj+'-'+i,lang:'pt-BR'});
    for(const x of l)E[p+x.k]=x.d}
  for(const x of L)if(x.l&&x.d===hj&&!E['l'+x.k]){foi++;await self.registration.showNotification(x.n||'Lembrete',{body:x.t,icon:'icon-192.png',badge:'badge.png',tag:'lem-'+x.k,data:{abre:x.v},lang:'pt-BR'});E['l'+x.k]=x.d}
  for(const k in E)if(E[k]<dia(-10))delete E[k];await poe('./__enviados',E);return foi}
self.addEventListener('periodicsync',e=>{if(e.tag==='vencimentos')e.waitUntil(avisa())});
// Envio diário: chega vazio, só para acordar. O navegador exige mostrar algo a cada envio; sem conta para avisar, sai um aviso sem som.
self.addEventListener('push',e=>e.waitUntil((async()=>{
  if(!await caches.has(AV)||Notification.permission!=='granted')return;
  const foi=await avisa().catch(()=>0);await(await caches.open(AV)).put('./__envio',new Response(JSON.stringify(Date.now())));
  if(!foi)await self.registration.showNotification('Nada novo hoje',{body:'Nenhum aviso novo de vencimento.',icon:'icon-192.png',badge:'badge.png',tag:'dia',silent:true,lang:'pt-BR'})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();const v=e.notification.data?.abre;e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>{if(!l[0])return self.clients.openWindow(v?'./?abre='+v:'./');if(v)l[0].postMessage({abre:v});return l[0].focus()}))});
