const C='crkveni-v33';
const FILES=['./','index.html','manifest.webmanifest','icons/icon.svg','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='cs-rem').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return; // mapa i ostalo sa interneta ide mimo keša
if(e.request.mode==='navigate'||/\.(html|webmanifest)$|\/$/.test(new URL(e.request.url).pathname)){e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(h=>h||caches.match('index.html'))));return}
e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit||caches.match('index.html'));return hit||net}))});
/* dnevni podsetnici: stranica upisuje listu u keš 'cs-rem', a ovde je čitamo */
const today=()=>{const t=new Date();return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
async function notifyToday(){const c=await caches.open('cs-rem');const r=await c.match('rem.json');if(!r)return;const list=await r.json();
const shown=await c.match('shown.json').then(x=>x?x.json():{}).catch(()=>({}));
for(const x of list.filter(x=>x.date===today()&&!shown[x.tag])){await self.registration.showNotification(x.title,{body:x.body,tag:x.tag,icon:'icons/icon-192.png',badge:'icons/icon-192.png'});shown[x.tag]=1}
await c.put('shown.json',new Response(JSON.stringify(shown)))}
self.addEventListener('periodicsync',e=>{if(e.tag==='cs-daily')e.waitUntil(notifyToday())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(w=>w.length?w[0].focus():self.clients.openWindow('./#danas')))});
