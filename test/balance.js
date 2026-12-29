require('../src/data.js');require('../src/engine.js');const E=ENGINE,H=DATA.HUBS.length;
const clone=o=>structuredClone(o);
const val=st=>{const z=E.strain(st),s=z.s;const mv=s.air+s.mer+s.sol;return Math.min(Math.log(z.mult),5)+.12*Math.min(s.inf,12)+.1*Math.min(mv,16)+.07*Math.min(s.fur,10)-(z.risk.l===3?3:z.risk.l===2?1:0)+.03*s.let};
function arrange(st){let best=val(st);for(let k=0;k<3;k++){for(const b of st.bag.slice())for(let i=0;i<st.build.length;i++){const c=clone(st);E.move(c,b.u,'build',i);if(c.build.length>st.slots)continue;const v=val(c);if(v>best+.01){best=v;Object.assign(st,c);break}}
 for(const m of st.build.slice()){const c=clone(st);E.move(c,m.u,'bag');const v=val(c);if(c.bag.length<=6&&v>best+.01){best=v;Object.assign(st,c)}}}
 while(st.edits>0){let bv=val(st),bc=null;for(let a=0;a<12;a++){for(let b=a+1;b<12;b++){const c=clone(st);if(E.swapDna(c,a,b)&&val(c)>bv+.02){bv=val(c);bc=c}}const c=clone(st);E.mutDna(c,a);if(val(c)>bv+.02){bv=val(c);bc=c}}if(!bc)break;Object.assign(st,bc)}}
function game(seed,smart,force){const st=E.newRun(seed,'std',2026);const cr=smart?st.coreOffer.map(id=>{const c=clone(st);E.chooseCore(c,id);return[val(c),id]}).sort((a,b)=>b[0]-a[0])[0][1]:st.coreOffer[0];E.chooseCore(st,cr);const out=[];
 while(1){if(smart)arrange(st);const hs=E.world(st).hubs,S=E.launch(st,smart?hs.map((h,i)=>[Math.log10(h.pop)-1.6*h.dev,i]).sort((a,b)=>b[0]-a[0])[0][1]:Math.floor(Math.random()*hs.length));
  while(!S.done){E.tick(S);if(smart&&S.act&&S.t>10&&S.panic<.8){const q=S.h.map((h,i)=>[h.on&&!h.down?h.al*(.2+hs[i].dev):0,i]).sort((a,b)=>b[0]-a[0])[0];const t=S.h.map((h,i)=>[h.on?0:h.N*(1-hs[i].dev*.5),i]).sort((a,b)=>b[0]-a[0])[0];if(S.cure>.35&&q[0]>.1)E.action(S,'percer',q[1]);else if(t[0]>1)E.action(S,'vol',t[1]);else if(q[0]>.1)E.action(S,'percer',q[1])}}
  const cure=S.cure,f=E.finish(st,S);out.push({r:st.round,score:f.score,win:f.win,why:S.why,touched:S.touched,cure});
  if(!f.win){if(!force||S.why!=='time')return out;st.phase='shop';st.money+=5;st.offer=[];st.relicOffer=[];st.reroll=3;E.reroll(st)}if(st.round>=(force?12:36))return out;
  if(st.bonus){let bv=-99,bc=null;for(const id of st.bonus)for(const it of st.build){const c=clone(st);if(!E.takeBonus(c,id,it.u))continue;const v=val(c)+(id==='archives'&&S.cure>.3?.8:id==='vol'||id==='caisse'?.4:id==='prime'?.3:0);if(v>bv){bv=v;bc=c}if(!smart)break}if(bc)Object.assign(st,bc)}
  if(smart){for(let g=0;g<6;g++){let bv=val(st)+.05,bc=null;const tr=f=>{const c=clone(st);if(f(c)){arrange2(c);if(val(c)>bv){bv=val(c);bc=c}}};
     st.offer.forEach(o=>tr(c=>E.buy(c,o.u)));st.relicOffer.forEach(o=>tr(c=>E.buyRelic(c,o)));if(bc)Object.assign(st,bc);else if(st.slots<6&&E.buySlot(st));else if(st.money>9&&E.reroll(st));else break}}
  else st.offer.slice().forEach(o=>Math.random()<.6&&E.buy(st,o.u));
  E.next(st)}}
function arrange2(st){let best=val(st);for(const b of st.bag.slice())for(let i=0;i<st.build.length;i++){const c=clone(st);E.move(c,b.u,'build',i);const v=val(c);if(v>best){best=v;Object.assign(st,c)}}}
const pct=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*p)],n=+process.argv[2]||40;
const run=(smart,force)=>Array.from({length:n},(_,i)=>game('BOT'+(i+(+process.argv[5]||1000)),smart,force));
for(const sm of process.argv[4]==='bon'?[true]:process.argv[4]==='hasard'?[false]:[true,false]){const g=run(sm,process.argv[3]!=='wins');console.log(sm?'BON':'HASARD');
 if(process.argv[3]!=='wins')for(let r=0;r<12;r++){const a=g.map(x=>x[r]).filter(Boolean);if(a.length<3)break;console.log('mois',r+1,'n',a.length,[.1,.25,.5,.75,.9].map(p=>pct(a.map(x=>x.score),p).toExponential(1)).join(' '),'pays',pct(a.map(x=>x.touched),.5),'remede',pct(a.map(x=>x.cure),.5).toFixed(2),'fin',['extinct','cure','world'].map(w=>a.filter(x=>x.why===w).length).join('/'))}
 else{const L=g.map(x=>x[x.length-1]),h={};L.forEach(x=>{const k=x.win?'36+':x.r+x.why[0];h[k]=(h[k]||0)+1});console.log('Terre finie',L.filter(x=>x.r>12).length+'/'+n,'planete 2 finie',L.filter(x=>x.r>24).length,JSON.stringify(h))}}
