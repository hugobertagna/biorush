// Jeu jouable sans connexion : la page vient du réseau quand il répond vite, sinon de la dernière copie. Les sons sont gardés après une première écoute.
const V='biorush-1',NOYAU=['./','manifest.webmanifest','docs/icone-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(NOYAU)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})()));
const morceau=async(r,plage)=>{const b=await r.arrayBuffer(),m=/bytes=(\d+)-(\d*)/.exec(plage)||[0,0,''],a=+m[1],z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})};
async function repond(e,q,u){const c=await caches.open(V),k=u.origin+u.pathname.replace(/index\.html$/,''),plage=q.headers.get('range');
 if(u.pathname.includes('/sons/')){const r=await c.match(k);if(r)return plage?morceau(r,plage):r;if(plage){e.waitUntil(fetch(k,{cache:'force-cache'}).then(x=>x.status===200&&c.put(k,x)).catch(()=>{}));return fetch(q)}const x=await fetch(q);if(x.status===200)e.waitUntil(c.put(k,x.clone()));return x}
 const reseau=fetch(q).then(x=>{if(x.status===200)e.waitUntil(c.put(k,x.clone()));return x}),copie=await c.match(k);if(!copie)return reseau;
 return Promise.race([reseau.catch(()=>copie),new Promise(r=>setTimeout(()=>r(copie),4000))])}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method==='GET'&&u.origin===self.location.origin)e.respondWith(repond(e,q,u))});
