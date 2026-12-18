const version='balloon-v1'
self.oninstall=e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(['./','./index.html','./style.css','./game.js','./icon.svg','./icon.png','./app.webmanifest'])))
self.onfetch=e=>{
 if(e.request.method!=='GET')return
 e.respondWith(fetch(e.request).catch(()=>caches.open(version).then(cache=>cache.match(e.request))))
}
