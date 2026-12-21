/* Quest Log: offline cache + phone alerts.
   When you upload new app files, change VERSION (e.g. questlog-v4). */
const VERSION='questlog-v3';
const CORE=['./','index.html','manifest.webmanifest','Art/sprites.png','Art/floor.png','Art/wall.png','Icons/icon-192.png','Icons/icon-512.png','Icons/maskable-512.png','Icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='ql-data').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin===location.origin){
  e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
 }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c));return res})));
 }
});

/* ---------- alerts ----------
   GitHub only sends a wake-up with the kind of alert ("morning", "evening", "plan", "test").
   The words come from your quests saved on this phone, which never leave it. */
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const addDays=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x};
async function state(){try{const c=await caches.open('ql-data'),r=await c.match('ql-state');return r?await r.json():null}catch(e){return null}}
function note(kind,S){
 if(kind==='test')return{title:'Quest Log alerts are on',body:'Your hero will call you at your chosen times.'};
 if(!S||!S.hero||!S.hero.name)return{title:'Quest Log',body:'Your adventure is waiting. Open Quest Log to plan your quests.'};
 const now=new Date(),t=dkey(now),y=dkey(addDays(now,-1)),wg=new Set((S.wgoals||[]).map(w=>w.id));
 const items=(S.items||[]).filter(i=>wg.has(i.wg));
 const all=items.filter(i=>i.dates.includes(t)),open=all.filter(i=>!(t in i.done));
 const names=l=>l.slice(0,3).map(i=>i.text).join(', ')+(l.length>3?` +${l.length-3} more`:'');
 const log=S.log||{},missed=items.some(i=>i.dates.includes(y))&&!((log[y]&&log[y].c)>0)&&!(log[y]&&log[y].sw);
 let streak=0;for(let d=(log[t]&&log[t].c>0)?now:addDays(now,-1);;d=addDays(d,-1)){const l=log[dkey(d)];if(l&&(l.c>0||l.sw))streak++;else break;if(streak>999)break}
 if(kind==='morning'){
  if(missed&&all.length)return{title:'Second wind!',body:`You missed yesterday. Finish 3 quests today for double XP and save your streak. Today: ${names(all)}.`};
  return all.length?{title:`${all.length} quest${all.length>1?'s':''} today`,body:`${names(all)}. Your boss is waiting.`}:{title:'Nothing planned today',body:'Open the Journey and give today a quest.'};
 }
 if(kind==='evening')return open.length?{title:`${open.length} quest${open.length>1?'s':''} still open`,body:`${names(open)}.${streak?` Keep your ${streak}-day streak alive!`:''}`}:{title:'All quests done today',body:`Well fought.${streak?` ${streak}-day streak!`:''} Rest at camp and write a reflection.`};
 if(kind==='plan'){
  const ws=S.weekStart||0,start=addDays(now,-((now.getDay()-ws+7)%7)),next=[...Array(7)].map((_,i)=>dkey(addDays(start,7+i)));
  const n=items.filter(i=>i.dates.some(k=>next.includes(k))).length;
  return n?{title:'Next week is ready',body:`${n} quest${n>1?'s':''} planned. Tap to review your bosses.`}:{title:'Plan next week',body:'Next week has no quests yet. Open the Journey and set your bosses.'};
 }
 return{title:'Quest Log',body:'Open Quest Log to see your quests.'};
}
self.addEventListener('push',e=>{
 let d={};try{d=e.data?e.data.json():{}}catch(x){}
 e.waitUntil(state().then(S=>{const n=note(d.kind||'morning',S);return self.registration.showNotification(n.title,{body:n.body,icon:'Icons/icon-192.png',badge:'Icons/icon-192.png',tag:'ql-'+(d.kind||'x'),renotify:true,data:{url:'./'}})}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}));
});
