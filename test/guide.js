// Joueurs automatiques. node test/guide.js [parties] [début] [dernier mois] [normal|encaisse|debutant] [kit] [époque : 1900, 1930, 1960, 1990 ou 2020]
// FOU=1 : prend le défi fou chaque fois qu'il est proposé.
// normal : suit les prévisions, joue ses 2 actions, éclate 3 bulles sur 4, sans toucher à l'ADN.
// encaisse : comme normal, mais arrête le mois dès que c'est possible.
// debutant : départ au hasard, une action par mois, une bulle sur deux, choisit parmi les 2 meilleures offres une fois sur deux, au hasard sinon.
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads'),os=require('os');require('../src/data.js');require('../src/engine.js');const E=ENGINE,cl=structuredClone;
function game(g,last,mode,kit,ere=2026){const deb=mode==='debutant',st=E.newRun((deb?'D':'G')+String(g).padStart(7,'0'),kit,ere),M=[];let x=g*7919+13;const rnd=()=>(x=(x*1103515245+12345)&0x7fffffff)/0x7fffffff;
 // choix d'une offre : le meilleur pour le joueur normal
 const choose=(l,base)=>{l.sort((a,b)=>b.w-a.w);if(!l.length)return null;if(!deb)return l[0].w>base?l[0]:null;return rnd()<.5?l[Math.floor(rnd()*Math.min(2,l.length))]:l[Math.floor(rnd()*l.length)]};
 E.chooseCore(st,st.coreOffer[g%3],'x');
 while(1){if(st.bag.length&&(!deb||rnd()<.5))E.arrange(st);while(st.bag.length&&st.build.length<st.slots)E.move(st,st.bag[0].u,'build');
  const H=E.world(st).hubs,hub=deb?Math.floor(rnd()*H.length):H.map((h,i)=>[Math.log10(h.pop)-1.6*h.dev,i]).sort((a,c)=>c[0]-a[0])[g%6][1],F=E.forecast(st,hub);if(process.env.FOU&&E.cibleFou(st,F))E.parier(st);const S=E.launch(st,hub);let n=0;
  while(!S.done){E.tick(S);if(mode==='encaisse'&&E.encaisser(S))break;for(const b of S.bul.slice())if((b.id*7+g+st.round)%(deb?2:4))E.pop(S,b.id);
   // cibles, convois, charges et frénésie
   if(S.cib){const p=E.phase(S),h=(S.cib.i*7+g+st.round)%(deb?2:4);if(h&&p>(deb?.3:(g+S.t)%2?.6:.3)&&p<(deb?.6:1))E.tir(S,S.cib.i)}
   for(const c of S.conv.slice())if(S.t-c.d>=2&&(c.id*5+g+st.round)%(deb?2:4))E.coupe(S,c.id);
   {const B=S.h.map((h,i)=>[h.S/h.N>.3?h.S:0,i]).sort((a,b)=>b[0]-a[0]);if(S.fe>0)for(let k=0;k<(deb?2:3);k++)E.tir(S,B[k%4][1]);else if(S.nrj>=(deb?3:1)&&S.t>3)E.tir(S,B[(S.t+g)%6][1])}
   if(S.act&&S.t>8&&S.t%6===0&&!(deb&&n++)){const q=E.targets(S,'percer')[0],t=E.targets(S,'vol')[0];if(st.round>1&&S.cure>.3&&q)E.action(S,'percer',q.i);else if(t)E.action(S,'vol',t.i)}}
  const c=S.cure,l=S.locks||0,f=E.finish(st,S),d=f.decompte,gain=f.score-d.depart;
  M.push({fo:f.fou?+f.fou.ok:-1,o:st.build.some(x=>x.id==='ouro'),e:f.world&&st.round<12,df:S.defi?+(S.infected>=S.defi):-1,a:E.avis(F),win:f.win,sv:Math.max(...M.map(x=>x.sv||0),0)+l-(M.l0||0),m:st.round,r:f.score/f.quota,c,s:f.score,l:l-(M.l0||0),i:d.depart/f.quota,k:d.lignes.reduce((a,x)=>a+x.g,0)/Math.max(1,gain),p:st.money,t:f.tier,h:S.touched,why:f.win?'':S.why});M.l0=l;if(f.warp)M.l0=0;
  if(!f.win||st.round>=last)return M;
  // poids des choix : la plus forte variation de prévision parmi les mutations et les offres du mois
  const B=[],n0=st.w?st.w.infected*1e6-1:0,v0=st.warp?0:E.peek(st).v-n0,ec=f=>{if(f)M[M.length-1].x=Math.max(M[M.length-1].x||0,Math.abs((f.v-n0)/v0-1))};for(const id of st.bonus)for(const q of st.build){const d=cl(st);if(E.takeBonus(d,id,q.u)){const f=st.warp?null:E.peek(d);ec(f);B.push({w:f?E.worth(f):0,d})}}if(!st.warp){st.offer.forEach(o=>ec(E.peek(st,c=>{c.money+=99;return E.buy(c,o.u)},o.u)));st.relicOffer.forEach(o=>ec(E.peek(st,c=>{c.money+=99;return E.buyRelic(c,o)})))}Object.assign(st,choose(B,-99).d);
  const buy=()=>{const v=E.worth(E.peek(st))+.04,L=[],tr=(fn,u)=>{const d=cl(st);if(fn(d))L.push({w:E.worth(E.peek(st,fn,u)),d})};st.offer.forEach(o=>tr(c=>E.buy(c,o.u),o.u));st.relicOffer.forEach(o=>tr(c=>E.buyRelic(c,o)));return choose(L,v)};
  if(!st.warp){if(st.pack&&(st.pack.cost===0||st.money>=st.pack.cost+4)&&E.openPack(st)){const v=E.worth(E.peek(st)),L=st.pack.open.map(o=>{const d=cl(st);return{w:E.takePack(d,o.u)?E.worth(E.peek(st,c=>E.takePack(c,o.u),o.u)):-99,d}}),b=choose(L,v-.05);if(b&&b.w>-99)Object.assign(st,b.d);else E.skipPack(st)}
   // il garde 20 pièces pour les intérêts et dépense le reste
   for(let k=0;k<7;k++){const b=buy();if(b)Object.assign(st,b.d);else if(st.slots<6&&E.buySlot(st));else if(!deb&&st.money>=20+st.reroll&&E.reroll(st));else break}}
  E.next(st)}}
if(!isMainThread){const{n,b,last,mode,kit,ere}=workerData;for(const g of n)parentPort.postMessage(game(g+b,last,mode,kit,ere))}
else if(require.main===module){const n=+process.argv[2]||20,b=+process.argv[3]||0,last=+process.argv[4]||13,mode=process.argv[5]||'normal',kit=process.argv[6],ere=process.argv[7]||2026,k=Math.min(n,Math.max(1,os.cpus().length-2),10),G=[];let left=k;
 for(let w=0;w<k;w++)new Worker(__filename,{workerData:{n:Array.from({length:n},(_,i)=>i).filter(i=>i%k===w),b,last,mode,kit,ere}}).on('message',m=>G.push(m)).on('error',e=>{throw e}).on('exit',()=>{if(!--left)show(G,mode)});
 const p=(a,q)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length*q)]};
 function show(G,mode){const end={},E=G.map(g=>g[g.length-1]);E.forEach(x=>{const k=x.m>12?'Terre finie':'mois '+x.m+' '+x.why;end[k]=(end[k]||0)+1});const w=E.filter(x=>x.m>12).length;
  console.log(ere,mode,'| Terre finie',w+'/'+G.length,(100*w/G.length).toFixed(0)+' %','| fin médiane : mois',p(E.map(x=>x.m),.5),'|',Object.keys(end).sort((a,b)=>parseInt(a.slice(5))-parseInt(b.slice(5))).map(k=>k+' '+end[k]).join(', '));
  for(let m=1;m<=Math.min(last,24);m++){const a=G.flat().filter(x=>x.m===m);if(!a.length)continue;const q=(k,z=.5)=>p(a.map(x=>x[k]),z);console.log(String(m).padStart(2),'n',a.length,'score/obj',[.1,.5,.9].map(z=>q('r',z).toFixed(1)).join(' '),'med',q('s').toExponential(1),'depart/obj',q('i').toFixed(2),'combos',Math.round(q('k')*100)+'%','paliers',(a.reduce((s,x)=>s+x.t,0)/a.length).toFixed(1),'pieces',q('p'),'remede',q('c').toFixed(2),'pays',q('h'),'choix>=15%',Math.round(100*a.filter(x=>x.x>=.15).length/Math.max(1,a.filter(x=>x.x!==undefined).length))+'%','justesse',a.filter(x=>x.a===1&&x.win).length+'/'+a.filter(x=>x.a===1).length,'bonne voie',Math.round(100*a.filter(x=>x.a===0).length/a.length)+'%','defi',a.filter(x=>x.df===1).length+'/'+a.filter(x=>x.df>=0).length,'fou',a.filter(x=>x.fo===1).length+'/'+a.filter(x=>x.fo>=0).length,'insuf',a.filter(x=>x.a===2&&x.win).length+'/'+a.filter(x=>x.a===2).length)}
  const L=E.filter(x=>x.why);console.log('causes : objectif',L.filter(x=>x.why==='time').length,'remede',L.filter(x=>x.why==='cure').length,'extinction',L.filter(x=>x.why==='extinct').length,'| parties avec un confinement',E.filter(x=>x.sv).length+'/'+E.length);
  const J=G.filter(g=>g.some(x=>x.m===7)),t=l=>l.filter(g=>g[g.length-1].m>12).length+'/'+l.length,o=g=>g.find(x=>x.m===7).o;console.log('Terres finies avant décembre',G.filter(g=>g.some(x=>x.e&&x.m<12)).length,'| en juillet, avec Inversine',t(J.filter(o)),'sans',t(J.filter(g=>!o(g))))}}
module.exports={game};
