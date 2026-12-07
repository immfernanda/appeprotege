const C='patinhos-18',A=['./','index.html','app.js','agua.js','img/agua.webp','img/espuma.webp','img/agua-reserva.webp','img/logo-horizontal.svg','img/pato1.webp','img/pato2.webp','img/pato3.webp','img/pato4.webp','img/mergulho.webp','img/festeiro.webp','som/quack.mp3','fontes/BowlbyOne.woff2','fontes/Onest.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A)))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(x=>{if(x.ok){const k=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
