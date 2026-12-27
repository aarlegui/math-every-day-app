// La compilación identifica todos los recursos del sitio por su contenido.
const prefix='math-every-day:'+self.registration.scope+'@';
const cacheName=prefix+'565b9ab88eab90f7';
const files=['index.html','estilo.css','marca.svg','icono.png','icono-192.png','manifest.webmanifest','dibujos.js','bloques.js','app.js','retos.json'];
const urls=files.map(file=>new URL(file,self.registration.scope).href);

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  const retos=await (await cache.match(urls.at(-1))).json();
  if(!Array.isArray(retos)||retos.length!==500||retos[0].id!=="m1-1"||retos.some(r=>r.pasos.length!==2||!r.inicio||!r.dibujo||r.pasos.some(p=>p.opciones.length!==6)))throw Error('Catálogo incompleto');
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const previous=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==cacheName);
  await Promise.all(previous.map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data!=='check-offline'||!event.ports[0])return;
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    const stored=await cache.keys();
    event.ports[0].postMessage(urls.every(url=>stored.some(item=>item.url===url)));
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';
  url.hash='';
  const target=url.href===self.registration.scope?urls[0]:url.href;
  if(!urls.includes(target))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const saved=await cache.match(target);
    if(saved)return saved;
    const response=await fetch(event.request);
    if(response.ok)await cache.put(target,response.clone());
    return response;
  })());
});
