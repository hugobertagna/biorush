// Règles pures : aucun affichage. Même seed + mêmes choix = même partie.
(function(root){
const D=root.DATA, T=Object.keys(D.TAGS), MOIS=30;
// réglages, mesurés avec test/guide.js : frappes (n0 à mc, F Terre, G planètes suivantes), frein de la contagion, panique, remède, extinction
const K={tg:.012,tp:.7,tm:[1,4,3,1.5],tn:3,te:4,fd:5,cv:.01,n0:1,nk:4,nm:20,cap:.4,br:.92,b0:4,b1:4,p0:.12,p1:1,pd:.012,p2:6,c0:.0009,c1:.028,c2:.0018,ext:.01,v:.025,enc:1,cr:1.5,pa:[1,3,6],dp:[0,2,4],av:1.5,wo:.93,avp:4,ch:.3,iv:1.2,mc:5,lk:.5,f0:3.5,f1:5,fm:.03,al:.5,ex:.5,si:.04,sv:.02,de:1.2,F:[1,.72,.57,.0265,.021,.016,.0071,.0048,.0041,.0021,.002,.0027],G:[.0024,.0017,.0018,.0009,.0007,.00058,.00035,.00028,.00026,.00018,.0002,.00034]};
// objectif d'infectés cumulés à la fin de chaque mois, sur Terre
const QUOTAS=[10,700,5e4,2e6,2e7,8e7,2e8,4.5e8,9e8,1.6e9,2.7e9,4.15e9];
// planètes suivantes, par tranche de 8,3 milliards d'habitants : la souche arrive déjà forte
const SUITE=[1e4,5e5,1e7,6e7,1.8e8,4e8,8e8,1.3e9,2e9,2.8e9,3.7e9,4.6e9];
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return (h^h>>>16)>>>0}
function mul(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function newSeed(){const a=new Uint32Array(8);(root.crypto||globalThis.crypto).getRandomValues(a);const s=[...a].map(x=>ALPHA[x%32]).join('');return s.slice(0,4)+'-'+s.slice(4)}
function normSeed(s){s=String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);return s.length>4?s.slice(0,4)+'-'+s.slice(4):s}
// Chaque usage a son propre flux : relancer la boutique ne change pas les mutations.
function R(st,name){const k=st.rngs[name]=(st.rngs[name]||0)+1;return mul(hash(st.seed+'|'+name+'|'+k))}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuf=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const relN=id=>D.RELICS.find(x=>x.id===id).name;
const mol=id=>D.MOLS.find(m=>m.id===id), core=st=>D.CORES.find(c=>c.id===st.core), has=(st,id)=>st.relics.includes(id);
const pk=(a,b)=>[a,b].sort().join('+');

const DOUX=['ports','ciel','silence','gel'];
// époque : sans choix, la seed tire une tranche puis une année précise ; un nombre donne l'année exacte
const ereDe=st=>D.ERES.find(e=>e.id===st.ere),anneeDe=(seed,e)=>e.de+Math.floor(mul(hash(seed+'|annee|'+e.id))()*(e.a-e.de+1));
const ereAt=an=>D.ERES.find(e=>an>=e.de&&an<=e.a)||null;
const PASSE=D.ERES.filter(e=>!e.futur);
function epoque(seed,x){const s=normSeed(seed),as=/^P([1-4])$/i.exec(x||'');if(s==='EGGM-OON')return{ere:'1960',an:1969,pd:0};if(as)return{ere:D.ASTRES[as[1]].ere,an:2026,pd:+as[1]};if(typeof x==='number'&&ereAt(x))return{ere:ereAt(x).id,an:x,pd:0};const e=D.ERES.find(q=>q.id===x)||PASSE[Math.floor(mul(hash(s+'|epoque'))()*PASSE.length)];return{ere:e.id,an:anneeDe(s,e),pd:0}}
function peuple(an){const l=D.PEUPLE;let i=1;while(i<l.length-1&&l[i][0]<an)i++;const[a,x]=l[i-1],[b,y]=l[i];return Math.round((x+(y-x)*(an-a)/(b-a))*1e3)*1e6}
const popOf=st=>peuple(st.an);
// planète aléatoire (départ P4) : type et population tirés de la seed. pop : habitants, écrits avec 2 chiffres utiles
const sauvage=st=>{if(st.pd!==4)return null;const r=mul(hash(st.seed+'|sauvage')),t=D.SAUVAGES[Math.floor(r()*D.SAUVAGES.length)];return{...t,pop:+Math.pow(10,t.lo+r()*(t.hi-t.lo)).toPrecision(2)}};
// habitants de la planète où se joue le mois n
const popN=(st,n=st.round)=>{const a=Math.floor((n-1)/12),v=sauvage(st);return v?v.pop*Math.pow(2,a):popOf(st)*Math.pow(2,(st.pd||0)+a)};
// échelle d'une planète aléatoire : 1 = la Terre ; les objectifs et la vitesse suivent l'ordre de grandeur de sa population
const echelle=(st,n=st.round)=>st.pd!==4?1:n>12?(Math.log10(popN(st,n)*.55)-1)/(Math.log10(4.6e9)-1):(Math.log10(popN(st,n)*.5)-1)/(Math.log10(4.15e9)-1);
function newRun(seed,kit,ere){
 seed=normSeed(seed)||newSeed();
 const st={v:3,kit:D.KITS.some(k=>k.id===kit)?kit:'std',jour:null,...epoque(seed,ere),w:null,seed,rngs:{},round:1,phase:'core',money:6,slots:4,build:[],bag:[],relics:[],core:null,name:'Bio',names:[],nom:{p:'',r:'Bio',s:''},vis:[],pack:null,drifts:[],hist:[],fou:0,serie:0,ami:0,edits:2,log:{best:0,total:0,infected:0,deaths:0,by:{},combo:null},uid:1};
 let r=R(st,'monde');
 st.coreOffer=shuf(r,D.CORES).slice(0,3).map(c=>c.id);
 const fixed=new Set(D.REACT.map(x=>pk(x[0],x[1]))), free=[];
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)if(!fixed.has(pk(T[i],T[j])))free.push([T[i],T[j]]);
 const A=['Résonance','Cascade','Éclipse','Mutinerie','Floraison','Fracture'],B=['azurée','spectrale','primordiale','inverse','boréale','écarlate'];
 const an=shuf(r,A);st.anom=shuf(r,free).slice(0,5).map((p,i)=>[p[0],p[1],an[i]+' '+pick(r,B),i<4?+(1.7+r()*.9).toFixed(1):.5]);
 const eff=shuf(r,[['inf',3],['fur',3],['let',3],['air',3],['mer',3],['sol',3],['let',-3],['x',1.3],['x',1.5],['add',.5],['add',.8],['inf',2]]).slice(0,7).concat([['x',1.4]]);
 const all=[];for(const a of 'ATCG')for(const b of 'ATCG')for(const c of 'ATCG')all.push(a+b+c);
 const cs=shuf(r,all);st.codons={};eff.forEach((e,i)=>st.codons[cs[i]]=e);
 do st.dna=Array.from({length:12},()=>pick(r,['A','T','C','G']));while(codons(st).some(o=>o.e));
 st.events=Array.from({length:120},(_,i)=>i<3||i%2?'rien':pick(r,D.EVENTS).id);
 // un mois spécial tous les 3 mois ; mars reste doux
 const bs=shuf(r,D.BOSSES),dx=shuf(r,D.BOSSES.filter(b=>DOUX.includes(b.id)));let bi=0;st.bosses=Array.from({length:60},(_,i)=>{if(i%4===0)return dx[i/4%dx.length].id;let b;do b=bs[bi++%bs.length].id;while(i%4===1&&b===dx[(i-1)/4%dx.length].id);return b});
 // le kit s'applique après tous les tirages : il ne change donc rien au hasard
 if(st.kit==='contre'){st.money+=6;st.slots=3}
 if(st.kit==='collec')st.relics.push(pick(mul(hash(seed+'|kit')),D.RELICS).id);
 if(st.kit==='gene'){st.money-=4;st.edits+=3}
 return st;
}
// seed secrète : la Lune et ses 1 969 habitants
const egg=st=>st.seed.replace('-','')==='EGGMOON'&&planetOf(st)===0;
const bossAt=(st,n)=>{if(n%3)return null;const b=D.BOSSES.find(b=>b.id===st.bosses[(n/3-1)%st.bosses.length]);return b.old&&ereDe(st).mer?{...b,name:b.old}:b},bossOf=st=>bossAt(st,st.round);
// prochain mois spécial après le mois en cours ; dans = 1 pour le mois suivant
function bossAhead(st){const a=st.warp?(annee(st)+1)*12+1:st.round+1;let n=a;while(n%3)n++;return{dans:n-a+1,mois:D.MONTHS[(n-1)%12],n,boss:bossAt(st,n)}}
const dnaOn=st=>st.round>2||st.kit==='gene';
const eventOf=st=>D.EVENTS.find(e=>e.id===st.events[(st.round-1)%120]);
const monthOf=st=>(st.round-1)%12,annee=st=>Math.floor((st.round-1)/12),planetOf=st=>(st.pd||0)+annee(st);
function quota(n){const p=Math.floor((n-1)/12),m=(n-1)%12;return p?SUITE[m]*Math.pow(2,p):QUOTAS[m]}
// objectif du mois, kit compris ; toujours atteignable
const quotaOf=(st,n=st.round)=>{if(st.pd===4){const m=(n-1)%12,q=+Math.pow(10,1+(Math.log10(n>12?SUITE[m]:QUOTAS[m])-1)*echelle(st,n)).toPrecision(2);return Math.round(st.kit==='collec'?Math.min(q*1.15,(q+popN(st,n)*.93)/2):q)}const pk=popOf(st)/D.POP*(n<4?1:Math.pow(2,st.pd||0)),q=n<4||pk===1?quota(n):+(quota(n)*pk).toPrecision(2);return st.kit==='collec'?Math.round(Math.min(q*1.15,(q+popOf(st)*Math.pow(2,(st.pd||0)+Math.floor((n-1)/12))*.93)/2)):q};
// défi facultatif : avec de l’avance, 1,5 fois les infectés de départ, sans dépasser la moitié des habitants encore sains. Le rater ne fait pas perdre ; 0 = pas de défi
function defiOf(st,n=st.round){const q=quotaOf(st,n),w=st.w;if(st.phase==='sim'&&n===st.round&&w)return Math.round(w.defi*1e6);if(!w||st.warp||n!==(st.phase==='shop'?st.round+1:st.round))return 0;
 const i=w.infected,T=st.pd===4?popN(st,n)/1e6:popOf(st)/1e6*Math.pow(2,(st.pd||0)+Math.floor((n-1)/12));const d=Math.floor(Math.min(i*K.av,i+Math.max(0,K.wo*T-i)*.5)*1e6);return d>q?d:0}
const avance=(st,n=st.round)=>defiOf(st,n)>0;
// défi fou : d'avril à décembre, une mise sur un total que la prévision n'atteint pas. Il faut bien jouer le mois, et les réussites d'affilée paient plus
const FOU=[0,0,0,1.15,1.14,1.17,1.28,1.3,1.35,1.55,1.6,1.75],MISE=4,gainFou=st=>12+3*Math.min(3,st.serie||0);
function cibleFou(st,f){const m=FOU[monthOf(st)];if(!m||st.phase!=='lab'||st.warp||!f||avis(f)||f.why==='world')return 0;const i=st.w?st.w.infected*1e6:1,v=+Math.max(i+(f.v-i)*m,f.q*1.1).toPrecision(3);return v>world(st).total*.9e6?0:v}
function parier(st){if(st.fou===st.round){st.fou=0;return true}if(st.phase!=='lab'||st.money<MISE)return false;st.fou=st.round;return true}
function chooseCore(st,id,name){if(st.phase!=='core'||!st.coreOffer.includes(id))return false;st.core=id;setName(st,name);
 const r=R(st,'depart');st.phase='lab';
 // main de départ : 2 cartes posées, la 3e en réserve ajoute un combo et aucun conflit
 // jugée sur le départ normal : le kit ne change pas la main
 const keep=[st.kit,st.relics,st.slots];st.kit='std';st.relics=[];st.slots=4;
 for(let k=0;k<5000;k++){const h=shuf(r,D.MOLS.filter(m=>m.r===1&&!m.sp)).slice(0,3).map(m=>({...make(st,r,m),ed:'',xt:null}));st.build=h;st.bag=[];const z=strain(st);st.build=h.slice(0,2);st.bag=[h[2]];
  if(!z.steps.some(x=>x.bad)&&z.steps.filter(x=>x.rx).length>strain(st).steps.filter(x=>x.rx).length&&z.risk.l<3&&forecast(st).ok)break}
 [st.kit,st.relics,st.slots]=keep;
 st.phase='lab';startLab(st);return true}
function startLab(st){st.edits=Math.min(8,st.edits+(st.round>1?1:0)+(core(st).sp==='edit'?1:0)+(has(st,'centri')?2:0)+(world(st).trait.id==='orage'?1:0))}
function make(st,r,m){let w=r()*100,e=D.EDITIONS[0];for(const x of D.EDITIONS){if(w<x.w){e=x;break}w-=x.w}
 return{u:st.uid++,id:m.id,lv:1,ed:e.id,xt:e.id==='irradie'?pick(r,T.filter(t=>!m.tags.includes(t))):null,g:0}}
const cost=i=>2+mol(i.id).r*2+(i.ed?1:0), sell=i=>Math.max(1,Math.floor(cost(i)*i.lv/2));

function codons(st){const o=[];for(let i=0;i<4;i++){const c=st.dna.slice(i*3,i*3+3).join('');o.push({c,e:st.codons[c]||null})}return o}
function tagsOf(it){const m=mol(it.id);return m.tags.concat(it.xt?[it.xt]:[])}
const MAXCO=K.mc;
// Lecture complète de la souche : stats + liste ordonnée des multiplicateurs visibles.
// dès la 2e planète, une ou deux familles ne servent plus à rien : il faut changer de cartes
function immuns(st,p=planetOf(st)){return p<1?[]:shuf(mul(hash(st.seed+'|immun|'+p)),T).slice(0,p===4&&st.pd===4?sauvage(st).imm:p>1&&p!==st.pd?2:1)}
function strain(st){
 const s={inf:0,let:0,fur:0,air:0,mer:0,sol:0},tags={},steps=[],late=[];T.forEach(t=>tags[t]=0);
 const add=(o,k=1)=>{for(const q in o)s[q]+=o[q]*k},c=core(st),ev=eventOf(st).id,bo=(bossOf(st)||{}).id;
 let plus=0,money=0,climat=c.sp==='climat'||has(st,'frigo'),deathX=(c.sp==='mort2'?2:1)*(has(st,'os')?2:1),chainX=has(st,'domino')?.1:.05,collapse=has(st,'bouton')?.1:0,noConf=false,cn=collapse?relN('bouton'):'';const cu=[],pu=[],gel=bo==='gel'&&st.build.length?st.build[0].u:null,fz=i=>gel!==null&&i===0;
 const px=(n,v,us=[])=>steps.push({n,v,us});
 add(c.s);const tr=world(st).trait;if(tr.s)add(tr.s);c.tags.forEach(t=>tags[t]++);
 st.build.forEach((it,i)=>{if(fz(i))return;let src=it,m=mol(it.id);
  tagsOf(it).forEach(t=>tags[t]+=1);
  if(m.sp&&m.sp[0]==='copy'&&i>0&&!fz(i-1)){const l=st.build[i-1];if(mol(l.id).sp?.[0]!=='copy')src=l}
  const k=1+(it.lv-1)*.6,mm=mol(src.id);for(const q in mm.s)s[q]+=Math.round(mm.s[q]*(mm.s[q]>0?k:1));
  if(it.ed==='cristal'){plus+=.5;pu.push(it.u)}if(it.ed==='instable'){s.fur-=1;s.let+=2}});
 st.drifts.forEach(d=>{if(d.tag)tags[d.tag]++;if(d.s)add(d.s);if(d.add)plus+=d.add});
 const cod=codons(st);if(bo!=='genome')cod.forEach(o=>{if(!o.e)return;const[k,v]=o.e;if(k==='add')plus+=v;else if(k!=='x')s[k]+=v});
 if(has(st,'masque'))s.air+=2;if(has(st,'ancre'))s.mer+=2;if(ev==='festival')s.air+=3;if(ev==='exode')s.sol+=3;if(ev==='marees')s.mer+=3;if(ev==='greve')s.mer=Math.floor(s.mer/2);
 if(bo==='ciel')s.air=0;if(bo==='ports')s.mer=0;if(bo==='mur')s.sol=0;
 for(const q in s)s[q]=Math.max(q==='inf'?1:0,Math.min(q==='inf'||q==='let'?20:15,s[q]));
 immuns(st).forEach(t=>tags[t]=0);let vac=null;if(bo==='vaccin'){vac=T.reduce((a,b)=>tags[b]>tags[a]?b:a);tags[vac]=0}
 const rx=[];for(const[a,b,n,v]of D.REACT.concat(st.anom)){const l=Math.min(tags[a],tags[b]);if(l>0)rx.push({a,b,n,v,l,us:st.build.filter((it,i)=>!fz(i)&&tagsOf(it).some(t=>t===a||t===b)).map(it=>it.u)})}
 noConf=st.build.some((x,i)=>x.id==='ouro'&&!fz(i));
 // seuls les 5 meilleurs combos frappent ; les conflits comptent toujours, sauf retournés par Inversine : ce sont alors des combos comme les autres
 if(noConf)for(const x of rx)if(x.v<1)x.v=K.iv;
 for(const x of rx)x.w=x.v>=1?1+(x.v-1)*(bo==='silence'?.5:1)*(1+(x.l-1)*.6):x.v;
 const forts=rx.filter(x=>x.v>=1).sort((x,y)=>y.w-x.w),veille=forts.splice(MAXCO).map(x=>({n:x.n,v:x.w,a:x.a,b:x.b,rx:1,us:x.us}));let act=0;
 // plus
 if(has(st,'fiole'))plus+=.5;if(has(st,'trou'))plus+=.25*st.bag.length;if(ev==='orage')plus+=.3*tags.Oxydant;
 st.build.forEach((it,i)=>{if(fz(i))return;let m=mol(it.id),k=1+(it.lv-1)*.5,us=[it.u];if(m.sp?.[0]==='copy'&&i>0&&!fz(i-1))m=mol(st.build[i-1].id);if(!m.sp)return;const[z,a,b]=m.sp,nm=mol(it.id).name;
  if(z==='add'){plus+=a*k;pu.push(it.u)}if(z==='money')money+=a*it.lv;if(z==='chain')chainX+=a*k;if(z==='collapse'){collapse+=a*k;cn=nm;cu.push(it.u)}
  if(z==='perTag'&&tags[a])px(nm,1+b*k*tags[a],us);if(z==='x')px(nm,1+(a-1)*k,us);if(z==='grow')px(nm,1+it.g*a*k,us);
  if(z==='empty'&&st.slots>st.build.length)px(nm,1+a*k*(st.slots-st.build.length),us);if(z==='first'&&i===0)px(nm,1+(a-1)*k,us);
  if(z==='letMin'&&s.let>=a)px(nm,1+(b-1)*k,us);if(z==='letMax'&&s.let<=a)px(nm,1+(b-1)*k,us);
  if(z==='hubs')late.push({n:nm,us,t:'hubs',a,v:1+(b-1)*k});if(z==='rand')late.push({n:nm,us,t:'rand',a,b:b*k});
  if(z==='react'){const q=forts.length;if(q)px(nm,1+a*k*q,us)}});
 st.build.forEach((it,i)=>{if(fz(i))return;if(it.ed==='instable')px(mol(it.id).name+' instable',1.6,[it.u]);if(it.ed==='doree')money+=2});
 if(plus)steps.unshift({n:'Bonus d’infections',v:1+plus,us:[...new Set(pu)]});
 for(const x of rx){let v;if(x.v>=1){if(!forts.includes(x))continue;v=x.w;act++;if(has(st,'compteur'))v*=1.15}
  else v=has(st,'loupe')?1-(1-x.v)/2:x.v;
  steps.push({n:x.n,v,rx:1,bad:v<1,a:x.a,b:x.b,us:x.us})}
 if(bo!=='genome'){const on=cod.filter(o=>o.e);cod.forEach(o=>{if(o.e?.[0]==='x')px('Code '+o.c,o.e[1])});
  if(has(st,'codex')&&on.length)px(relN('codex'),1.15**on.length);if(on.length===4)px('Génome parfait',2);
  if(has(st,'miroir')&&new Set(cod.map(o=>o.c)).size<4)px(relN('miroir'),1.5)}
 if(c.sp==='plein'&&st.build.length>=st.slots)px('Bactériophage complet',1.5);
 if(has(st,'cage')&&st.build.length<st.slots)px(relN('cage'),1.4);if(has(st,'cloche')&&s.let<s.inf)px(relN('cloche'),2);
 if(ev==='fuite')px('Fuite de labo',1.3);
 return{s,tags,steps,veille,late,money,climat,deathX,chainX,collapse,cn,cu,vac,gel,mult:steps.reduce((a,x)=>a*x.v,1),risk:risk(s)};
}
const params=s=>({beta:.029+.006*s.inf,mu:.0017*Math.pow(s.let,1.6),rec:.018});
function risk(s){const{beta,mu,rec}=params(s),mv=s.air+s.mer+s.sol,q=(mu+rec)/beta;
 if(q>.85)return{l:3,t:'Trop mortelle : les malades meurent avant de contaminer.'};
 if(q>.55&&mv<9)return{l:2,t:'Mortelle et peu mobile : elle risque de s’éteindre.'};
 if(mv<8)return{l:mv<5?2:1,t:'Peu mobile : elle risque de rester dans son pays.'};
 if(q>.55)return{l:1,t:'Rapide et meurtrière : il faut voyager vite.'};
 if(s.fur<2)return{l:1,t:'Très visible : les chercheurs la repéreront tôt.'};
 return{l:0,t:'Souche stable.'}}
// ---- mondes : la Terre, puis des planètes générées par la seed, deux fois plus peuplées à chaque saut
const vec=(lat,lon)=>{const a=lat*Math.PI/180,o=lon*Math.PI/180;return[Math.cos(a)*Math.sin(o),Math.sin(a),Math.cos(a)*Math.cos(o)]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],WC={};
function world(st){const p=planetOf(st),k=st.seed+p+'|'+st.an+(st.pd===4?'x':'');if(WC[k])return WC[k];const r=mul(hash(st.seed+'|planete|'+p)),w={p,name:'Terre',hubs:null,land:null};
 if(!p){const k=popOf(st)/1e6/D.HUBS.reduce((a,h)=>a+h.pop,0);w.hubs=D.HUBS.map(h=>({...h,pop:h.pop*k}));w.trait=D.TRAITS[0];
  if(ereDe(st).futur){w.futur=1;for(const h of w.hubs){h.name='Néo-'+h.name.replace(/^(Le |La |L’|L')/,'');h.dev=+(.7+h.dev*.3).toFixed(2)}}}
 else{const A=['Vo','Ka','Ze','Or','Thu','My','Xa','Bré','Lu','Ny','Qui','Sor','Ix','Eo','Dra'],B=['ra','lis','nth','mo','ré','gon','via','ska','dor','phe','zul','ta'],C=['','','n','s','x','ia'],nm=()=>pick(r,A)+pick(r,B)+pick(r,C);
  w.trait=D.TRAITS[1+Math.floor(r()*(D.TRAITS.length-1))];w.name=nm()+' '+['II','III','IV','V','VI','VII'][Math.floor(r()*6)];
  const N=6+Math.floor(r()*4),bl=[];for(let i=0;i<N;i++){const y=1.5*r()-.75,o=r()*6.283,q=Math.sqrt(1-y*y);bl.push({c:[q*Math.sin(o),y,q*Math.cos(o)],r:.3+r()*.42,f:[2+r()*4,2+r()*4,r()*6]})}
  w.land=v=>{for(let i=0;i<N;i++){const b=bl[i],a=Math.acos(Math.max(-1,Math.min(1,dot(v,b.c))));if(a<b.r*(1+.22*Math.sin(v[0]*b.f[0]*3+b.f[2])+.2*Math.sin(v[1]*b.f[1]*3+v[2]*4)))return i+1}return 0};
  const pts=[],used=new Set();for(let t=0;t<9000&&pts.length<38;t++){const y=1.8*r()-.9,o=r()*6.283,q=Math.sqrt(1-y*y),v=[q*Math.sin(o),y,q*Math.cos(o)],l=w.land(v);if(!l||pts.some(x=>dot(x.v,v)>Math.cos(.21)))continue;let n;do n=nm();while(used.has(n));used.add(n);pts.push({v,l,n})}
  w.hubs=pts.map(x=>({name:x.n,pays:'',cap:true,lat:Math.asin(x.v[1])*57.29578,lon:Math.atan2(x.v[0],x.v[2])*57.29578,pop:Math.pow(10,1+r()*2.1),cont:'C'+x.l,clim:Math.abs(x.v[1])>.7?'f':Math.abs(x.v[1])<.35?'c':'t',dev:+(.1+r()*.9).toFixed(2),ile:false}));
  const tot=w.hubs.reduce((a,h)=>a+h.pop,0),aim=st.pd===4?popN(st)/1e6:popOf(st)/1e6*Math.pow(2,p);w.hubs.forEach(h=>h.pop*=aim/tot);
  if(st.pd===4&&p===4){const v=w.sv=sauvage(st);if(v.id==='savante')w.hubs.forEach(h=>h.dev=+(.7+h.dev*.3).toFixed(2));if(v.id==='vierge')w.hubs.forEach(h=>h.dev=+(h.dev*.5).toFixed(2))}}
 w.total=w.hubs.reduce((a,h)=>a+h.pop,0);
 // routes déduites de la géographie
 const V=w.hubs.map(h=>vec(h.lat,h.lon)),n=V.length,near=(i,f,k)=>[...V.keys()].filter(j=>j!==i&&f(j)).sort((a,b)=>dot(V[b],V[i])-dot(V[a],V[i])).slice(0,k),H=w.hubs,mk=()=>{const s=new Set();return{add:(i,j)=>s.add(Math.min(i,j)+'-'+Math.max(i,j)),get:()=>[...s].map(x=>x.split('-').map(Number))}};
 const sol=mk(),mer=mk(),air=mk(),am=c=>c==='AmN'||c==='AmS',same=(i,j)=>p?H[i].cont===H[j].cont:am(H[i].cont)===am(H[j].cont);
 for(let i=0;i<n;i++){if(!H[i].ile)near(i,j=>!H[j].ile&&same(i,j)&&dot(V[i],V[j])>.72,3).forEach(j=>sol.add(i,j));near(i,j=>H[j].cont!==H[i].cont||H[j].ile||H[i].ile,2).forEach(j=>mer.add(i,j));near(i,()=>true,2).forEach(j=>air.add(i,j));near(i,j=>H[j].dev>.6&&dot(V[i],V[j])<.75,2).forEach(j=>air.add(i,j))}
 w.routes={sol:sol.get(),mer:mer.get(),air:air.get()};return WC[k]=w}
const ease=h=>{const v=Math.log10(h.pop+.01)-h.dev*1.6;return v>1.75?0:v>.9?1:2};
// Une planète = un seul foyer mondial qui continue de mois en mois. Unité interne : millions de personnes.
// part de l'objectif à gagner dans le mois, par rapport à la Terre : une grande planète demande des bonds plus grands
const pas=st=>{const k=echelle(st),n=st.round,m=(n-1)%12;if(k===1||n<4||!m)return 1;const Q=n>12?SUITE:QUOTAS,r=Q[m]/Q[m-1];return(1-Math.pow(r,-k))/(1-1/r)};
// ordre de grandeur d'un nombre de malades, ramené à la Terre
const lg=(S,n)=>{const l=Math.log10(n*1e6+1);return S.k===1||l<=1?l:1+(l-1)/S.k};
function launch(st,hub){
 if(st.phase!=='lab')return null;const but=quotaOf(st)*1e-6,defi=defiOf(st)*1e-6,fou=st.fou===st.round&&st.money>=MISE?cibleFou(st,forecast(st,hub??undefined))*1e-6:0;const W=world(st),z=strain(st),ev=eventOf(st).id,bo=(bossOf(st)||{}).id,fresh=!st.w;
 if(fresh){if(!W.hubs[hub])return null;st.w={cure:0,infected:0,deaths:0,touched:0,collapsed:0,flash:false,days:0,panic:0,lock:0,start:hub,h:W.hubs.map(h=>({N:h.pop,S:h.pop,I:0,D:0,q:0,al:0,on:false,down:false}))};seed(st.w,hub,1e-6);if(egg(st))st.w.moon={N:.001969,S:.001969,I:0,D:0,on:false,full:false};
  if(has(st,'passe')){const r=R(st,'passe');let o;do o=Math.floor(r()*W.hubs.length);while(o===hub);seed(st.w,o,1e-6)}}
 const S=st.w,mo=st.round;if(fou)st.money-=MISE;if(fresh)st.money+=K.dp[ease(W.hubs[hub])];
 Object.assign(S,{lune:0,t:0,max:MOIS,z,act:bo==='radio'?0:2+(has(st,'hazmat')?1:0),chain:0,lastEv:-99,bestChain:0,M:1,mer:!!ereDe(st).mer,fo:(annee(st)?K.G:K.F)[monthOf(st)]*ereDe(st).f*(st.pd?D.ASTRES[st.pd].f:1)*(W.sv?W.sv.f:1)*pas(st),k:echelle(st),vit:mo===1?1:echelle(st),res:W.sv?W.sv.res:1,cvk:annee(st)?K.cv:ereDe(st).cv||K.cv,fixe:mo>3,done:false,why:'',enc:0,incub:0,fired:[],i0:S.infected,d0:S.deaths,
  r:mul(hash(st.seed+'|sim|'+mo)),W,p:annee(st),jeu:{t:0,c:0,p:0,v:0,a:0,b:0,f:0},alertK:(has(st,'journal')?.7:1)*(ev==='panne'?.5:1)*(ev==='peur'?1.4:1),labK:ereDe(st).lab*(st.pd?D.ASTRES[st.pd].l:1)*(W.sv?W.sv.l:1)*(has(st,'sablier')?.8:1)*(bo==='court'?2:1)*Math.pow(1.6,annee(st))*(W.trait.id==='savants'?.75:1),panK:(W.trait.id==='calme'?.5:1)*(W.sv?W.sv.pan:1),ev,quota:but,defi,fou,but:Math.max(but,defi),chute:0,pe:false,tb:0,
  rb:mul(hash(st.seed+'|bulles|'+mo)),bul:[],bulG:0,bp:0,bid:0,extra:{},tier:0,cv:0,first:!S.collapsed});
 {const b=S.but,c=Math.max(K.wo*W.total,b*1.01);S.tiers=(mo>3?[[1.15,.3],[1.4,.6],[1.8,.9]]:[[2,.3],[5,.6],[12,.9]]).map(([x,y])=>Math.min(b*x,b+(c-b)*y))}
 // bulles : quatre foyers en janvier, puis six mélangées
 S.plan=mo===1?[3,9,16,22].map(d=>({d,kind:'rouge'})):(k=>[2,6,11,15,20,24].map((d,i)=>({d:d+Math.floor(S.rb()*2),kind:k[i]})))(shuf(S.rb,['rouge','rouge','rouge','bleu','jaune',pick(S.rb,['rouge','jaune','bleu'])]));
 // gameplay en direct : cibles, convois et frénésie, avec leur propre hasard
 S.rj=mul(hash(st.seed+'|direct|'+mo));Object.assign(S,{elan:K.tm[(mo-1)%12]||1,nrj:2,fre:0,fe:0,nfe:0,cib:null,conv:[],cid:0,ch:0,cibP:[5,10,15,20,25].map(d=>d+Math.floor(S.rj()*2)),convP:(mo===1?[]:mo<4?[9,21]:mo<7?[7,15,24]:[6,12,18,24]).map(d=>d+Math.floor(S.rj()*3))});
 if(bo==='quar')S.h.forEach(h=>h.al=Math.min(1,h.al+.25));
 // les réactions éclatent une par une au fil du mois
 const jan=monthOf(st)===0;S.minG=jan?4e-6:1e-6;S.slow=mo===1?.92:1;
 S.queue=z.steps.map((x,i)=>({...x,d:jan?10+Math.floor(i*16/Math.max(3,z.steps.length)):2+Math.floor(i*25/Math.max(5,z.steps.length))}));
 for(const l of z.late)S.queue.push(l.t==='rand'?{n:l.n,us:l.us,v:+(l.a+S.r()*(l.b-l.a)).toFixed(2),d:15}:{n:l.n,us:l.us,v:l.v,d:jan?26:28,min:l.a});
 st.phase='sim';return S}
function seed(S,i,n){const h=S.h[i];n=Math.min(n,h.S);h.S-=n;h.I+=n;S.infected+=n;if(!h.on){h.on=true;S.touched++}}
const extra=(S,n,g,us=[])=>{const x=S.extra[n]=S.extra[n]||{g:0,us};x.g+=g*1e6};
// une bulle éclatée aide ; une bulle ratée ne coûte rien
function pop(S,id){if(S.done||!S.bul)return null;const j=S.bul.findIndex(b=>b.id===id);if(j<0)return null;const{kind,i}=S.bul.splice(j,1)[0],h=S.h[i];S.jeu.b++;let n=0,c=0,p=0;
 if(kind==='rouge'){n=Math.min(h.S,Math.max(1e-6,h.I*.03));h.S-=n;h.I+=n;S.infected+=n;S.bulG+=n;if(!h.on){h.on=true;S.touched++}}else if(kind==='jaune'){p=1;S.bp++}else{c=Math.min(S.cure,.01);S.cure-=c}
 return{k:'pop',kind,i,n:n*1e6,c,p}}
function bubble(S,out){for(const b of S.bul.slice())if(S.t>=b.fin){S.bul.splice(S.bul.indexOf(b),1);out.push({k:'perdue',id:b.id})}
 const b=S.plan[0];if(!b||b.d>S.t||S.bul.length>1)return;S.plan.shift();const H=S.W.hubs,sc=(h,i)=>b.kind==='bleu'?h.al*H[i].dev+1e-9:h.I*h.S/h.N,q=S.rb(),l=S.h.map((h,i)=>[h.on?sc(h,i):0,i]).filter(x=>x[0]>0&&!S.bul.some(o=>o.i===x[1])).sort((x,y)=>y[0]-x[0]).slice(0,5),i=l.length?l[Math.floor(q*l.length)][1]:S.start;
 const o={id:++S.bid,kind:b.kind,i,d:S.t,fin:S.t+8};S.bul.push(o);out.push({k:'bulle',id:o.id,kind:o.kind,i})}
// ---- gameplay en direct. Cible : gratuite, ×1,5, ou ×3 au bon moment. Ailleurs : une charge. En frénésie, tout est gratuit
const CIB=3,JUSTE=[.6,.9],CONV=5;
function chauffe(S,v){if(S.fe>0)return 0;S.fre=Math.min(1,S.fre+v);if(S.fre<1-1e-9)return 0;S.fre=0;S.fe=K.fd;S.nfe++;S.jeu.f++;return 1}
// un clic suit l'objectif, et grandit avec l'épidémie quand elle a pris de l'avance : il compte aussi au printemps
const enjeu=S=>S.quota*Math.max(1,S.infected/S.quota)**K.tp*(S.elan||1);
const phase=(S,fr=0)=>S.cib?(S.t+fr-S.cib.d)/CIB:-1;
function tir(S,i,fr=0){if(!S||S.done||!S.h||!S.h[i])return null;const h=S.h[i],c=S.cib&&S.cib.i===i,p=phase(S,fr),q=c?p>=JUSTE[0]&&p<=JUSTE[1]?3:1.5:1,f=S.fe>0;
 if(h.S<=1e-7)return null;if(!c&&!f){if(S.nrj<1)return null;S.nrj--}
 // les pays encore sains rapportent plus que les pays déjà malades
 const n=Math.min(h.S*.25,Math.max(1e-6*Math.round(q+.01),enjeu(S)*K.tg*q*(f&&!c?.6:1)*(.4+.6*h.S/h.N))),neuf=!h.on;let from=S.start,b=-9;
 if(neuf||c){const V=S.W.hubs.map(o=>vec(o.lat,o.lon));S.h.forEach((o,j)=>{const d=o.I>0&&j!==i?dot(V[i],V[j]):-9;if(d>b){b=d;from=j}})}
 S.jeu.t++;if(c){S.jeu.c++;if(q===3)S.jeu.p++}
 seed(S,i,n);extra(S,'Tes éternuements',n);if(c)S.cib=null;const go=chauffe(S,c?q===3?.25:.12:.05);return{k:'tir',i,n:n*1e6,q,c,neuf,from,go,f}}
function coupe(S,id){if(!S||S.done||!S.conv)return null;const j=S.conv.findIndex(c=>c.id===id);if(j<0)return null;S.jeu.v++;const c=S.conv.splice(j,1)[0],r=Math.min(S.cure,S.cvk);S.cure-=r;return{k:'coupe',a:c.a,b:c.b,c:r,go:chauffe(S,.25)}}
function direct(S,out){const H=S.W.hubs;if(S.fe>0&&!--S.fe)out.push({k:'calme'});if(S.t%K.te===0)S.nrj=Math.min(K.tn,S.nrj+1);
 if(S.cib&&S.t>=S.cib.d+CIB){out.push({k:'cibf',i:S.cib.i});S.cib=null}
 for(const c of S.conv.slice())if(S.t>=c.d+CONV){S.conv.splice(S.conv.indexOf(c),1);S.jeu.a++;S.cure=Math.min(.999,S.cure+S.cvk);out.push({k:'livre',i:c.b,id:c.id})}
 if(S.cibP.length&&S.cibP[0]<=S.t){S.cibP.shift();const q=S.rj(),l=S.h.map((h,i)=>[h.S/h.N>.3&&!S.bul.some(b=>b.i===i)?H[i].pop*(h.S/h.N):0,i]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,10);if(l.length){const i=l[Math.floor(q*l.length)][1];S.cib={i,d:S.t};out.push({k:'cible',i})}}
 if(S.convP.length&&S.convP[0]<=S.t){S.convP.shift();const q=S.rj(),A=H.map((h,i)=>[S.h[i].down?0:h.dev,i]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,6),B=S.h.map((h,i)=>[h.I,i]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,4);if(A.length&&B.length){const b=B[Math.floor(q*B.length)][1],a=A.find(x=>x[1]!==b);if(a){const c={id:++S.cid,a:a[1],b,d:S.t};S.conv.push(c);out.push({k:'convoi',...c,i:b})}}}}
function combo(S){S.chain=S.t-S.lastEv<=4?S.chain+1:1;S.lastEv=S.t;S.bestChain=Math.max(S.bestChain,S.chain)}
// une frappe touche d'autant plus de foyers que la souche a voyagé ; ce qui dépasse dans un pays saturé passe au suivant
const garde=S=>Math.pow(Math.min(1,S.quota/Math.max(S.infected,1e-9)),K.de);
const elan=S=>garde(S)*S.fo*Math.pow(K.fm,Math.max(0,Math.min(1,(lg(S,S.infected)-K.f0)/K.f1)));
// à partir d'avril, la force d'une frappe se règle sur l'échelle du mois : chaque multiplicateur ajoute sa part de nouveaux infectés
const poussee=(S,v,M)=>{const m=M*v,s=S.z.s;return S.quota*S.fo*Math.max(.35,1.3-.65*S.i0/S.quota)*(1+K.si*s.inf)*(1+K.sv*(s.air+s.mer+s.sol))*(Math.pow(m,K.ex)-Math.pow(M,K.ex))*(S.lock>0?K.lk:1)};
const portee=S=>Math.min(K.nm,K.n0+Math.floor(S.touched/K.nk));
// M : multiplicateur déjà accumulé ; max : plafond du gain, en millions
function strike(S,v,M=S.M,max=1/0){const l=S.h.map((h,i)=>[h.I*(v>=1?1-h.q*.6:1),i]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);if(!l.length)return null;
 if(v<1){const h=S.h[l[0][1]],x=h.I*(1-v);h.I-=x;return{i:l[0][1],g:-x,l:[l[0][1]]}}
 const n=portee(S),B=S.fixe?poussee(S,v,M):0,tb=B?l.slice(0,n).reduce((a,x)=>a+Math.sqrt(x[0]),0):1,k=(S.lock>0?K.lk:1)*elan(S)*(S.slow<1?1:Math.pow(M,K.al)),o=[];let reste=0,g=0;
 for(let j=0;j<l.length;j++){const h=S.h[l[j][1]];let w=(j<n?B?B*Math.sqrt(l[j][0])/tb*(1-h.q*.4):l[j][0]*(S.vit===1?(v-1)*k:Math.pow(1+(v-1)*k,S.vit)-1):0)+reste;if(!j)w=Math.max(S.minG,w);if(j>=n&&w<1e-6)break;const x=Math.min(j?h.S*K.cap:Math.max(h.S*K.cap,Math.min(h.S,S.minG)),w,max-g);reste=w-x;h.S-=x;h.I+=x;g+=x;if(x>0)o.push(l[j][1])}
 S.infected+=g;S.boom+=g;return{i:l[0][1],g,l:o}}
// passé un million de malades, les gens se protègent : la contagion seule ralentit, les combos prennent le relais
const frein=S=>1-K.br*Math.max(0,Math.min(1,(lg(S,S.infected)-K.b0)/K.b1));
function tick(S){
 if(S.done)return[];S.t++;S.days++;S.boom=0;const out=[],{s,climat}=S.z,{beta,mu,rec}=params(s),H=S.W.hubs;let tot=0,lab=0,chutes=0;
 if(S.incub>0)S.incub--;const quiet=S.incub>0,m=quiet?0:mu,hard=(S.slow||1)*Math.pow(.6,S.p)*(S.lock>0?.3:1)*frein(S)*garde(S)*S.res*S.vit,vi=S.vit,gd=S.k===1?1:8300/S.W.total,before=S.infected,mort0=S.deaths;
 for(const x of S.queue)if(!x.done&&x.d<=S.t){x.done=true;if(x.min&&S.touched<x.min)continue;const r=strike(S,x.v);S.M=Math.max(1,S.M*(S.fixe||x.v>=1?x.v:1));if(r){S.fired.push({n:x.n,v:x.v,bad:x.v<1,g:r.g*1e6,us:x.us||[],rx:x.rx?1:0});out.push({k:'react',i:r.i,n:x.n,v:x.v,g:r.g*1e6,c:S.fired.length,us:x.us||[],l:r.l})}}
 bubble(S,out);direct(S,out);
 S.h.forEach((h,i)=>{if(h.I<=0)return;let cl=H[i].clim;if(S.ev==='froid'&&cl==='c')cl='t';if(S.ev==='canicule'&&cl==='t')cl='c';
  const c=climat||cl==='t'?1:cl==='c'?.92:.8,dens=.78+.1*Math.log10(Math.max(1,h.N*gd)),ni=Math.min(h.S,h.I*beta*c*dens*hard*(1-h.q)*h.S/h.N),nd=h.I*m*vi;
  h.S-=ni;h.I+=ni-nd-h.I*rec*vi;h.D+=nd;if(h.I<3e-7)h.I=0;tot+=h.I;S.infected+=ni;S.deaths+=nd;
  if(ni>0)out.push({k:'inf',i,n:ni*1e6});
  const pl=lg(S,h.I),was=h.al;if(!quiet)h.al=Math.min(1,h.al+(Math.max(0,pl-2)*.0022+nd/h.N*3+h.I/h.N*.02+Math.min(.006,nd*gd*1e6*2e-6))*(.35+H[i].dev)*S.alertK/(1+s.fur*.16));
  if(was<.15&&h.al>=.15)out.push({k:'alert',i});const q=Math.min(.7,Math.max(0,(h.al-.3)*1));if(h.q<.5&&q>=.5)out.push({k:'quar',i});h.q=q;
  if(!h.down)lab+=H[i].dev*h.al;
  if(!h.down&&h.S/h.N<.4){h.down=true;S.collapsed++;combo(S);out.push({k:'down',i,c:S.chain,first:S.collapsed===1});if(H.every((o,j)=>o.cont!==H[i].cont||S.h[j].down))out.push({k:'cont',c:H[i].cont});chutes++}});
 // les pays tombés aujourd'hui relancent les foyers : sans le multiplicateur du mois, et 30 % de l'objectif au plus par mois ; ceux qui tombent à cause d'eux comptent demain
 for(let k=0;S.z.collapse&&k<chutes&&S.chute<S.quota*K.ch;k++){const r=strike(S,1+S.z.collapse*3,1,S.quota*K.ch-S.chute);if(!r)break;S.chute+=r.g;extra(S,S.z.cn,r.g,S.z.cu);out.push({k:'inf',i:r.i,n:r.g*1e6})}
 const kc=Math.floor(S.cure*4),c0=S.cure;S.cure=Math.min(1,S.cure+(quiet?0:(K.c0+Math.min(K.c1,lab*K.c2))*S.labK*(S.infected>=S.but?K.cr:1)));if(peutEnc(S)){S.tb=S.tb||S.t;S.pe=true}S.cv=S.cure-c0;if(Math.floor(S.cure*4)>kc&&S.cure<1)out.push({k:'cure',v:Math.floor(S.cure*4)*25});
 for(const kind of['air','mer','sol']){const v=s[kind];if(!v)continue;for(const rt of S.W.routes[kind])for(const[a,b]of[rt,[rt[1],rt[0]]]){
  const A=S.h[a],B=S.h[b];if(A.I<5e-6||B.on)continue;if(S.r()<v*.0011*Math.log10(A.I*1e6+1)*(1-A.q*.8)*(1-B.q*.6)*(S.lock>0?.12:1)){
   combo(S);const n=Math.max(1e-6,A.I*2e-5)*(1+S.r()*2)*(1+(S.chain-1)*S.z.chainX*10);seed(S,b,n);out.push({k:'jump',i:b,from:a,via:S.mer&&kind==='air'?'mer':kind,n:n*1e6,c:S.chain});
   if(!S.flash&&S.days<=100&&new Set(S.h.map((h,j)=>h.on?H[j].cont:0).filter(Boolean)).size>=4){S.flash=true;for(let j=0;j<4;j++){const r=strike(S,1.5);if(r)extra(S,'Pandémie éclair',r.g)}out.push({k:'flash',i:b})}}}}
 const L=S.moon;if(L){if(!L.on){if(S.days===3)out.push({k:'rocket'});if(S.days===7){L.on=true;L.I=1e-6;L.S-=1e-6;S.infected+=1e-6;S.lune+=5;out.push({k:'moon'})}}
  else if(L.I>0){const ni=Math.min(L.S,L.I*beta*L.S/L.N),nd=L.I*m;L.S-=ni;L.I+=ni-nd-L.I*rec;L.D+=nd;S.infected+=ni;S.deaths+=nd;if(!L.full&&L.S/L.N<.1){L.full=true;S.lune+=10;out.push({k:'moonfull'})}}tot+=L.I}
 // aller trop vite déclenche la panique : à 100 %, le monde se confine
 if(S.lock>0){S.lock--;if(!S.lock)out.push({k:'unlock'})}else{const g=S.infected/Math.max(before+S.boom,1e-6)-1,pk=S.panic;S.panic=Math.max(0,Math.min(1,S.panic-.012+((S.k===1?S.infected>.02:lg(S,S.infected)>4.3)?(Math.max(0,Math.min(1,g)-K.p0)*K.p1+Math.max(0,(S.deaths-mort0)/before-K.pd)*K.p2)*S.panK/(1+s.fur*.05):0)));if(pk<.5&&S.panic>=.5)out.push({k:'panic'});if(S.panic>=1){S.panic=.35;S.lock=8;S.locks=(S.locks||0)+1;out.push({k:'lock'})}}
 while(S.tier<3&&S.infected>=S.tiers[S.tier])out.push({k:'palier',n:++S.tier});
 if(tot<3e-7||(S.infected>1e-3&&tot<S.infected*K.ext)){S.done=true;S.why='extinct'}else if(S.cure>=1){S.done=true;S.why='cure'}else if(S.infected>=K.wo*S.W.total||S.h.every(h=>h.S/h.N<.03||(!h.on&&h.N<.1))){S.done=true;S.why='world'}else if(S.t>=S.max){S.done=true;S.why='time'}
 return out}
// agir tôt vaut presque autant qu'attendre : le gain vise le milieu entre le total et l'objectif
const ref=S=>Math.max(S.infected,Math.sqrt(S.infected*Math.max(S.quota,S.infected)));
// un pays touché peut encore recevoir des malades tant que moins de 20 % des habitants sont malades
const volN=(S,i)=>{const h=S.h[i];if(!h||h.S<=0||(h.on&&h.I/h.N>=.2))return 0;return Math.min(h.S,Math.max(2e-6,h.on?Math.min(h.S*.05,ref(S)*K.v):ref(S)*2e-5))},percN=(S,i)=>Math.min(S.cure,.02+.07*S.W.hubs[i].dev);
// 5 meilleures cibles : gain = personnes pour « vol », part du remède (0 à 1) pour « percer »
function targets(S,kind){if(!S||!S.W||S.done)return[];const H=S.W.hubs,{beta,mu,rec}=params(S.z.s),left=Math.max(1,S.max-S.t);
 return S.h.map((h,i)=>{if(kind==='percer')return h.al<.1?null:{i,gain:percN(S,i),w:percN(S,i)+h.al*H[i].dev*.05};
  const n=volN(S,i);if(!n)return null;const r=beta*Math.pow(.6,S.p)*(1-h.q)*h.S/h.N-mu-rec;return{i,gain:n*1e6,w:Math.min(h.S*.8,n*Math.exp(r*left))*(1-H[i].dev*.2)}}).filter(Boolean).sort((a,b)=>b.w-a.w||a.i-b.i).slice(0,5).map(({i,gain})=>({i,gain}))}
const cureEta=S=>{if(!S||!(S.cv>0))return null;const d=Math.ceil((1-S.cure)/S.cv-1e-6);return d>99?null:d};
function action(S,kind,i){if(S.done||S.act<1)return null;const h=S.h[i];
 if(kind==='percer'){if(!h||h.al<.1)return null;const c=percN(S,i);S.cure-=c;h.al=0;h.q=0;S.act--;return{k:'percer',i,c}}
 if(kind==='vol'){const n=volN(S,i),re=h&&h.on?1:0;if(!n)return null;S.act--;combo(S);seed(S,i,n);return{k:'jump',i,from:S.start,via:S.mer?'mer':'air',n:n*1e6,c:S.chain,re}}
 if(kind==='muter'){S.act--;const o=pick(S.r,[['inf',3],['inf',3],['fur',4],['air',4],['let',4],['let',-4]]);S.z.s[o[0]]=Math.max(0,S.z.s[o[0]]+o[1]);return{k:'muter',o}}
 if(kind==='incuber'){S.act--;S.incub=10;S.panic=Math.max(0,S.panic-.4);if(S.lock>0)S.lock=Math.max(1,S.lock-6);return{k:'incuber'}}
 return null}
// objectif atteint : on peut arrêter le mois contre des pièces ; avec de l'avance, il faut réussir le défi ou attendre le 10e jour
const peutEnc=S=>!!S&&!S.done&&S.max-S.t>=3&&(S.infected>=S.but||(S.infected>=S.quota&&S.t>=10));
function encaisser(S){if(!peutEnc(S))return false;S.done=true;S.why='time';S.enc=K.enc;return true}
function finish(st,S){
 const score=Math.floor(S.infected*1e6+1e-6),q=quotaOf(st),win=S.why==='world'||(S.why==='time'&&score>=q),dm=(S.deaths-S.d0)*1e6;
 S.locked=S.locks>(S.l0||0);S.l0=S.locks||0;st.log.best=Math.max(st.log.best,score);let why='';const{mu,beta}=params(S.z.s);
 if(!win)why=S.why==='extinct'?(mu>beta*.4?'Trop létale, pas assez de Voyage : elle a tué ses malades et s’est éteinte.':'La souche s’est éteinte avant de se propager.')
  :S.why==='cure'?S.pe?'Tu avais atteint l’objectif : encaisser plus tôt t’aurait sauvé.':'La prochaine fois : plus de Discrétion, et sabote les labos.':S.locked?'Trop rapide : la panique a fermé le monde et la souche est restée bloquée.':S.touched<5&&st.round>1?'Elle n’a presque pas voyagé. Il te fallait plus de Voyage.':S.h.filter(h=>h.q>.5).length>S.touched/3?'Les quarantaines l’ont étouffée. Plus de Discrétion aurait aidé.':'Elle s’est propagée, mais trop lentement. Il te fallait plus de Contagion ou un combo.';
 while(S.tier<3&&S.infected>=S.tiers[S.tier])S.tier++;
 const pay={enc:win?S.enc||0:0,palier:win?K.pa.slice(0,S.tier).reduce((a,x)=>a+x,0):0,avance:win&&S.defi&&S.infected>=S.defi?K.avp:0,fou:win&&S.fou&&S.infected>=S.fou?gainFou(st):0,bulle:win?S.bp:0,lune:win?S.lune:0,base:win?4+(bossOf(st)?3:0):0,act:win?S.act:0,mort:win?Math.floor(Math.log10(dm+1)/3)*S.z.deathX:0,mult:win?S.z.money+(has(st,'banque')?3:0)+(eventOf(st).id==='soldes'?4:0)+(world(st).trait.id==='marche'?2:0):0,int:win?Math.min(5,Math.floor(st.money/5)):0};
 const fou=S.fou?{but:S.fou*1e6,ok:pay.fou>0}:null;if(fou)st.serie=fou.ok?(st.serie||0)+1:0;st.fou=0;
 for(const k in pay)st.money+=pay[k];st.build.forEach(i=>i.g++);const steps=S.fired,full=S.why==='world';
 // d'où vient le total : départ + contagion + bulles + chaque carte ou combo, dans l'ordre joué
 const fl=x=>Math.floor(x+1e-6),lignes=steps.filter(x=>!x.bad&&x.g>0).map(x=>({n:x.n,v:x.v,g:fl(x.g),us:x.us||[],rx:x.rx||0})).concat(Object.keys(S.extra).map(n=>({n,v:0,g:fl(S.extra[n].g),us:S.extra[n].us,rx:0}))),depart=fl(S.i0*1e6),bulles=fl(S.bulG*1e6);
 const decompte={depart,contagion:score-depart-bulles-lignes.reduce((a,x)=>a+x.g,0),bulles,lignes,conflits:steps.filter(x=>x.bad).map(x=>({n:x.n,v:x.v,g:Math.round(x.g),us:x.us||[]}))};
 let best=null;for(const x of lignes){if(!best||x.g>best.g)best={n:x.n,g:x.g};st.log.by[x.n]=(st.log.by[x.n]||0)+x.g;if(x.rx&&(!st.log.combo||x.g>st.log.combo.g))st.log.combo={n:x.n,v:x.v,g:x.g}}
 const jeu=S.jeu;delete S.jeu;st.hist=(st.hist||[]).concat({m:st.round,s:score,q,d:Math.round(S.deaths*1e6),c:+S.cure.toFixed(3)}).slice(-60);
 st.warp=win&&(full||monthOf(st)===11);const tier=S.tier;for(const k of['r','W','rb','rj','bul','tiers','plan','extra','cib','cibP','conv','convP'])delete S[k];S.z=null;S.queue=null;
 st.phase=win?'shop':'over';if(win)openShop(st);
 return{jeu,fou,morts:dm,cause:S.why,decompte,best,tier,manque:win?0:Math.max(0,1-score/q),steps,score,gain:score-Math.floor(S.i0*1e6),quota:q,win,why,pay,world:full,warp:st.warp}}
// ---- cartes mutation : une par mois, chacune transforme aussi le nom du virus
// une mutation sans effet n'est pas proposée, et une au moins change la prévision de 15 % quand c'est possible
function openBonus(st){const r=R(st,'bonus'),w=st.w,n=core(st).sp==='drift2'?4:3;st.tint=pick(r,T);const l=shuf(r,D.BONUS.filter(b=>!(b.id==='caisse'&&st.relics.length>4)&&!((b.id==='greffe'||b.id==='helice')&&st.round<2&&st.kit!=='gene')&&!(b.on==='mol'&&!st.build.length)&&!(st.warp&&['archives','soute','pistes'].includes(b.id))&&!(b.id==='archives'&&w.cure<.15)&&!(b.id==='pistes'&&!w.h.some(h=>h.al>=.15))&&!(b.id==='soute'&&w.h.every(h=>h.on)))).map(b=>b.id);
 st.bonus=l.slice(0,n);if(st.warp)return;const f0=peek(st),i0=w.infected*1e6,poids=id=>{const b=D.BONUS.find(x=>x.id===id),u=b.on==='mol'?st.build.map(x=>x.u):[0];st.bonus=[id];return Math.max(...u.map(x=>{const f=peek(st,c=>takeBonus(c,id,x));return f?Math.abs((f.v-i0)/Math.max(1,f0.v-i0)-1):0}))};
 const g=l.slice(0,n);let best=0,bi=null;for(const id of l){const p=poids(id);if(p>best){best=p;bi=id}if(best>=.15)break}if(bi&&!g.includes(bi))g[n-1]=bi;st.bonus=g}
// Nom : préfixe + racine + suffixe, puis la lettre du variant et le numéro de mutation. Aucun hasard.
const VOY='aeiouyéèêâîôûàùëïœæ',isV=c=>!!c&&VOY.includes(c.toLowerCase()),low1=x=>x.charAt(0).toLowerCase()+x.slice(1),cap1=x=>x.charAt(0).toUpperCase()+x.slice(1);
// certaines lettres étrangères changent de casse en ajoutant un accent séparé, que la sauvegarde refuserait
const propre=x=>x.normalize('NFKC').replace(/\p{M}/gu,'');
function stem(r){let i=r.length;while(i>0&&!isV(r[i-1]))i--;while(i>0&&isV(r[i-1]))i--;return i>=3?r.slice(0,i):r.replace(/[aeiouyéèêâîôûàùëï]+$/i,'')||r}
function colle(p,r,s){let b=r;if(s){b=stem(r);b+=isV(b.slice(-1))?s:'o'+s}if(p){b=low1(b);if(isV(p.slice(-1))&&isV(b[0]))p=p.slice(0,-1);b=p+b}return propre(cap1(b.replace(/([^aeiouyéèêâîôûàùëï])\1{2,}/gi,'$1$1')))}
function rename(st,b){const o=st.nom||{p:'',r:st.name,s:''},tag='-'+b.let+(st.names.length+1);let{p,s}=o;b.at==='p'?p=b.aff:s=b.aff;
 let r=o.r.replace(/[^\p{L}]/gu,'')||'Bio',t=colle(p,r,s)+tag;if(t.length>18){b.at==='p'?s='':p='';t=colle(p,r,s)+tag}
 while(t.length>18&&[...r].length>3){r=[...r].slice(0,-1).join('');t=colle(p,r,s)+tag}
 st.nom={p,r:o.r,s};st.vis=(st.vis||[]).concat(b.vis).slice(-6);st.names.push(st.name);return st.name=t}
function setName(st,n){st.name=[...String(n||'').normalize('NFKC').replace(/[^\p{L}\p{N} -]/gu,'').trim()].slice(0,12).join('').trim()||'Bio';st.names=[];st.nom={p:'',r:st.name,s:''};return st.name}
function takeBonus(st,id,u){const b=D.BONUS.find(x=>x.id===id);if(!b||!st.bonus||!st.bonus.includes(id))return null;const it=st.build.concat(st.bag).find(x=>x.u===u);if(b.on==='mol'&&!it)return null;
 const r=R(st,'gain'),w=st.w;let t=b.txt;st.bonus=null;
 if(b.on==='souche'&&b.fx)st.drifts.push({tag:null,add:b.fx.add||0,s:b.fx.s||{}});
 if(id==='helice')st.edits+=3;if(id==='prime')st.money+=8;if(id==='archives')w.cure=Math.max(0,w.cure-.1);if(id==='pistes')w.h.forEach(h=>h.al/=2);
 if(b.on==='mol'){t=mol(it.id).name;if(id==='bis')it.lv=Math.min(5,it.lv+1);else if(id==='teinte'){it.xt=st.tint;t+=' + '+st.tint}else{it.ed=b.fx;if(b.fx==='irradie')it.xt=pick(r,T.filter(x=>!mol(it.id).tags.includes(x)))}}
 if(id==='vol'){const x=make(st,r,pick(r,D.MOLS.filter(m=>m.r>=2)));if(!gain(st,x)){st.money+=4;t='Réserve pleine, +4 pièces'}else t=mol(x.id).name}
 if(id==='greffe'){const c=pick(r,Object.keys(st.codons)),k=codons(st).findIndex(o=>!o.e);if(k<0){st.money+=5;t='+5 pièces'}else{c.split('').forEach((x,j)=>st.dna[k*3+j]=x);t='Code '+c}}
 if(id==='soute'){const o=shuf(r,w.h.map((h,i)=>i).filter(i=>!w.h[i].on)).slice(0,3);o.forEach(i=>seed(w,i,Math.max(1e-6,w.infected*1e-5)));t=o.map(i=>world(st).hubs[i].name).join(', ')||'Le monde entier est déjà touché'}
 if(id==='caisse'){const x=pick(r,D.RELICS.filter(x=>!has(st,x.id)&&!st.relicOffer.includes(x.id)));st.relics.push(x.id);t=x.name}
 const old=st.name;return{t,old,name:rename(st,b),b}}
function openShop(st){st.reroll=3;stock(st);relics(st);
 // échantillon scellé : gratuit et rare après un mois spécial, aucun en janvier
 st.pack=bossOf(st)?{k:'rare',cost:0,open:null}:st.round<2?null:mul(hash(st.seed+'|scelle|'+st.round))()<.25?{k:'rare',cost:8,open:null}:{k:'mol',cost:5,open:null};openBonus(st)}
function relics(st){const q=R(st,'reliques');st.relicOffer=shuf(q,D.RELICS).filter(x=>!has(st,x.id)).slice(0,st.round>2?2:st.round-1).map(x=>x.id)}
// Le contenu dépend seulement de la seed et du mois.
function openPack(st){const p=st.pack;if(st.phase!=='shop'||!p||p.open||st.money<p.cost)return false;const r=mul(hash(st.seed+'|echantillon|'+st.round)),n=p.k==='rare'?2:3;st.money-=p.cost;p.open=[];
 while(p.open.length<n){const w=r(),m=pick(r,D.MOLS.filter(x=>x.r===(p.k==='rare'||w>.92?3:w<.5?1:2)));if(!p.open.some(o=>o.id===m.id))p.open.push(make(st,r,m))}return p.open}
function takePack(st,u){const it=st.pack?.open?.find(o=>o.u===u);if(!it)return false;const g=gain(st,it);if(g)st.pack=null;return g}
function skipPack(st){if(!st.pack?.open)return false;st.pack=null;st.money+=2;return true}
function stock(st){const r=R(st,'boutique');st.offer=[];while(st.offer.length<3){const w=r(),rr=w<Math.max(.4,.72-Math.min(12,st.round)*.03)?1:w<.95-Math.min(12,st.round)*.01?2:3;const m=pick(r,D.MOLS.filter(x=>x.r===rr));if(!st.offer.some(o=>o.id===m.id))st.offer.push(make(st,r,m))}}
const MAXBAG=6;
// ajoute une carte sans la payer : un doublon fusionne, une réserve pleine refuse
function gain(st,it){const twin=st.build.concat(st.bag).find(x=>x.id===it.id&&x.lv<4);
 if(twin){twin.lv++;if(it.ed&&!twin.ed){twin.ed=it.ed;twin.xt=it.xt}}else if(st.build.length<st.slots)st.build.push(it);else if(st.bag.length<MAXBAG)st.bag.push(it);else return false;return twin?'fusion':'achat'}
function buy(st,u){const it=st.offer.find(o=>o.u===u);if(!it||st.money<cost(it))return false;const g=gain(st,it);if(!g)return false;st.money-=cost(it);st.offer=st.offer.filter(o=>o!==it);return g}
function sellRelic(st,id){const i=st.relics.indexOf(id);if(i<0||st.phase==='sim')return false;st.relics.splice(i,1);st.money+=Math.floor(D.RELICS.find(x=>x.id===id).cost/2);return true}
function buyRelic(st,id){const x=D.RELICS.find(q=>q.id===id);if(!st.relicOffer.includes(id)||st.money<x.cost||st.relics.length>=5)return false;st.money-=x.cost;st.relics.push(id);st.relicOffer=st.relicOffer.filter(q=>q!==id);return true}
const slotCost=st=>8+Math.max(0,st.slots-4)*6;
function buySlot(st){if(st.slots>=6||st.money<slotCost(st))return false;st.money-=slotCost(st);st.slots++;return true}
function reroll(st){if(st.money<st.reroll)return false;st.money-=st.reroll++;stock(st);relics(st);return true}
function sellMol(st,u){for(const k of['build','bag']){const i=st[k].findIndex(x=>x.u===u);if(i>=0){st.money+=sell(st[k][i]);st[k].splice(i,1);return true}}return false}
function move(st,u,to,idx){let it;for(const k of['build','bag']){const i=st[k].findIndex(x=>x.u===u);if(i>=0){it=st[k][i];
  const cap=to==='build'?st.slots:MAXBAG;if(k!==to&&st[to].length>=cap){const j=Math.min(idx??cap-1,st[to].length-1),o=st[to][j];st[to][j]=it;st[k][i]=o;return true}
  st[k].splice(i,1);st[to].splice(Math.min(idx??99,st[to].length),0,it);return true}}return false}
function swapDna(st,a,b){if(st.edits<1||a===b||st.dna[a]===st.dna[b])return false;[st.dna[a],st.dna[b]]=[st.dna[b],st.dna[a]];st.edits--;return true}
function mutDna(st,a){if(st.edits<1)return false;st.dna[a]='ATCG'['ATCG'.indexOf(st.dna[a])+1&3];st.edits--;return true}
function next(st){if(st.phase!=='shop')return false;skipPack(st);st.pack=null;const p=planetOf(st);st.round=st.warp?(annee(st)+1)*12+1:st.round+1;if(st.warp)st.w=null;st.warp=false;st.bonus=null;st.phase='lab';startLab(st);return true}
// ---- prévision : le mois joué à blanc, sans aucune action du joueur
const EASY=st=>{const H=world(st).hubs;let b=0,v=-9;H.forEach((h,i)=>{const e=Math.log10(h.pop)-1.6*h.dev;if(e>v){v=e;b=i}});return b};
// lecture de la prévision : 0 en bonne voie, 1 de justesse (les actions décident), 2 insuffisant
const avis=f=>f.why==='extinct'||(f.why==='cure'&&!(f.tb&&f.tb<=27))?2:f.why==='cure'?1:f.why==='world'||f.v>=f.q*1.25?0:f.v>=f.q*.8?1:2;
function forecast(st,hub){const c=structuredClone(st);c.fou=0;const S=launch(c,hub??EASY(st));if(!S)return null;while(!S.done)tick(S);const v=S.infected*1e6;return{v,q:S.quota*1e6,tier:S.tier,cure:S.cure,panic:S.locks||0,touched:S.touched,why:S.why,tb:S.tb,ok:S.why==='world'||(S.why==='time'&&v>=S.quota*1e6)}}
const worth=f=>f?Math.log10(f.v+1)-(f.why==='cure'?2:f.cure*.3)-(f.why==='extinct'?2:0):-9;
// prévision du mois suivant depuis la boutique, après un changement éventuel ; u = carte à placer au mieux
function peek(st,fn,u){if(st.warp)return null;const c=structuredClone(st);if(fn&&!fn(c))return null;if(!next(c))return null;let f=forecast(c);if(c.bag.some(x=>x.u===u))for(const x of c.build.slice()){const d=structuredClone(c);move(d,u,'build',d.build.findIndex(y=>y.u===x.u));const g=forecast(d);if(worth(g)>worth(f)){f=g;f.place=x.id}}return f}
// meilleure carte de la réserve à poser tout de suite : {u, i, q} ou null ; q = nouvelles infections, comparées à la main actuelle
function conseil(st,hub,us){const n0=st.w?st.w.infected*1e6:0,f0=forecast(st,hub);let b=null,w=worth(f0)+.03;if(!f0)return null;for(const x of st.bag)if(!us||us.includes(x.u))for(let i=0;i<=st.build.length&&i<st.slots;i++){const c=structuredClone(st);if(st.build.length<st.slots&&i<st.build.length)continue;move(c,x.u,'build',i);const f=forecast(c,hub);if(worth(f)>w){w=worth(f);b={u:x.u,i,q:Math.max(1,f.v-n0)/Math.max(1,f0.v-n0)}}}return b}
function arrange(st,hub){let b=worth(forecast(st,hub)),n=0;for(let k=0;k<4;k++){let bc=null;const tr=f=>{const c=structuredClone(st);if(f(c)===false)return;const v=worth(forecast(c,hub));if(v>b+.01){b=v;bc=c}};
 for(const x of st.bag){if(st.build.length<st.slots)tr(c=>move(c,x.u,'build'));st.build.forEach((_,i)=>tr(c=>move(c,x.u,'build',i)))}
 if(st.bag.length<MAXBAG)for(const x of st.build)tr(c=>move(c,x.u,'bag'));
 // l'ordre ne compte que pour quelques cartes et pour la paillasse gelée
 if((bossOf(st)||{}).id==='gel'||st.build.some(x=>['first','copy'].includes(mol(x.id).sp?.[0])))st.build.forEach(x=>tr(c=>move(c,x.u,'build',0)));
 if(!bc)break;st.build=bc.build;st.bag=bc.bag;n++}return n}
// ---- pourquoi prendre ce choix : une phrase courte par carte, relique ou mutation
const FR=v=>String(+v.toFixed(2)).replace('.',','),VOIX={inf:'Contagion',let:'Mortalité',fur:'Discrétion',air:'Voyage',mer:'Voyage',sol:'Voyage'};
function why(st,q){
 const c=structuredClone(st);if(st.phase==='shop'&&!st.warp)c.round++;const U=t=>({k:'up',t}),X=t=>({k:'dn',t}),I=t=>({k:'info',t}),z0=strain(c),rx=z=>z.steps.filter(x=>x.rx),mv=z0.s.air+z0.s.mer+z0.s.sol;
 // ce qui change dans les réactions, du plus important au moins important
 const diff=z=>{const a=rx(z0).map(x=>x.n),nw=rx(z).filter(x=>!a.includes(x.n)),bad=nw.filter(x=>x.bad),ok=nw.filter(x=>!x.bad).sort((x,y)=>y.v-x.v);
  if(bad.length&&(!ok.length||z.mult<z0.mult))return X('Conflit : '+bad[0].n);if(ok.length>1){const t=`Combo : ${ok[0].n} et ${ok.length-1} autre${ok.length>2?'s':''}`;return U(t.length>34?ok.length+' nouveaux combos':t)}if(ok.length){return U('Combo : '+ok[0].n)}return null};
 const stat=(k,v)=>{const n=VOIX[k];if(n==='Voyage'&&v>0&&mv<9)return U(`+${v} Voyage, il t’en manque`);if(k==='fur'&&v>0&&z0.s.fur<3)return U(`+${v} Discrétion, il t’en faut`);if(k==='let'&&v<0&&z0.s.let>2)return U('Tes malades vivent plus longtemps');return I(`${v>0?'+':'−'}${Math.abs(v)} ${n}`)};
 if('mol'in q){const it=[...(st.offer||[]),...(st.pack?.open||[]),...st.bag].find(x=>x.u===q.mol);if(!it)return null;const m=mol(it.id),sp=m.sp||[],[z,a,b]=sp;
  const tw=st.build.concat(st.bag).find(x=>x.id===it.id&&x.u!==it.u&&x.lv<4);if(tw)return U(`Fusion, niveau ${tw.lv+1}`);
  const free=st.slots-st.build.length;c.slots=99;c.bag=c.bag.filter(x=>x.u!==it.u);c.build.push(structuredClone(it));const z1=strain(c),d=diff(z1);if(d)return d;
  if(z1.risk.l>z0.risk.l&&z1.risk.l>1&&(m.s.let||0)>0)return X('Elle tue trop vite tes malades');
  const pi=(z==='money'?a*it.lv:0)+(it.ed==='doree'?2:0);if(pi)return U(`Rapporte ${pi} pièce${pi>1?'s':''} par mois`);
  if(z==='letMin')return z1.s.let>=a?U('Effet actif dès maintenant'):X(`Il te faut ${a} de Mortalité`);if(z==='letMax')return z1.s.let<=a?U('Effet actif dès maintenant'):X('Mortalité trop haute pour elle');
  if(z==='react'){const n=rx(z0).filter(x=>!x.bad).length;return n?U(n>1?`Renforce tes ${n} combos`:'Renforce ton combo'):X('Aucun combo à renforcer')}
  if(z==='conflict'){const n=rx(z0).filter(x=>x.bad).length;return n?U(n>1?`Retourne ${n} conflits`:'Retourne ton conflit'):I('Utile seulement avec un conflit')}
  if(z==='empty')return free>1?U('Profite de tes places vides'):X('Aucune place vide pour elle');
  const im=immuns(st,planetOf(st)+(st.warp?1:0));if(tagsOf(it).every(t=>im.includes(t)))return X('Famille immunisée sur cette planète');
  const t=tagsOf(it).slice().sort((x,y)=>z1.tags[y]-z1.tags[x])[0];if(z1.tags[t]>2&&z1.vac!==t)return U(`${z1.tags[t]}e carte ${D.TN(t)}`);
  if(z==='hubs')return(st.w?.touched||0)>=a?U('Assez de pays touchés pour elle'):I(`Attend ${a} pays touchés`);
  if(z==='first')return I('À poser tout à gauche');if(z==='copy')return I('Copie la carte à sa gauche');if(z==='rand')return I('Un pari : ×1 à ×3');if(z==='grow')return I('Grandit chaque mois');
  if(z==='chain')return I('Utile si tu voyages beaucoup');if(z==='collapse')return I('Utile quand des pays tombent');if(z==='add')return U(`+${Math.round(a*100)} % d’infections`);if(z==='x')return U(`Infections ×${FR(a)}`);if(z==='perTag')return I(`Ajoute d’autres cartes ${D.TN(a)}`);
  const s=Object.keys(m.s).filter(k=>m.s[k]).sort((x,y)=>Math.abs(m.s[y])-Math.abs(m.s[x]));for(const k of s){const r=stat(k,m.s[k]);if(r.k==='up')return r}return s.length?stat(s[0],m.s[s[0]]):I('Une famille de plus')}
 if('relic'in q){const x=D.RELICS.find(o=>o.id===q.relic);if(!x)return null;const g=rx(z0).filter(o=>!o.bad).length,k=rx(z0).filter(o=>o.bad).length,cod=codons(c),on=cod.filter(o=>o.e).length,al=st.w?st.w.h.filter(h=>h.al>=.15).length:0,free=st.slots-st.build.length;
  switch(x.id){case'fiole':return U('+50 % d’infections');case'masque':return stat('air',2);case'ancre':return stat('mer',2);case'hazmat':return U('Une action de plus par mois');case'centri':return dnaOn(c)?U('2 modifications d’ADN par mois'):I('Utile dès que l’ADN s’ouvre');
   case'frigo':return z0.climat?X('Ton microbe ignore déjà le climat'):U('Plus fort en pays chaud ou froid');case'journal':return al>2?U(`${al} pays sont déjà en alerte`):I('Les pays réagissent plus tard');case'compteur':return g?U(g>1?`Renforce tes ${g} combos`:'Renforce ton combo'):X('Aucun combo à renforcer');
   case'cage':return free>0?U('Une place vide : actif de suite'):X('Tes emplacements sont pleins');case'sablier':return(st.w?.cure||0)>.25?U(`Remède déjà à ${Math.round(st.w.cure*100)} %`):I('Le remède ralentit');case'loupe':return k?U(k>1?`Adoucit tes ${k} conflits`:'Adoucit ton conflit'):I('Utile seulement avec un conflit');
   case'banque':return U('Rapporte 3 pièces par mois');case'domino':return I('Utile si tu voyages beaucoup');case'bouton':return I('Utile quand des pays tombent');case'codex':return on?U(on>1?`Renforce tes ${on} codes ADN`:'Renforce ton code ADN'):I('Utile avec un code ADN actif');
   case'miroir':return new Set(cod.map(o=>o.c)).size<4?U('Deux codes identiques : actif'):I('Copie un code ADN pour l’activer');case'passe':return I('Dès la prochaine planète');case'cloche':return z0.s.let<z0.s.inf?U('Infections ×2 dès maintenant'):X('Mortalité trop haute');
   case'os':return z0.s.let>4?U('Ta Mortalité rapporte double'):I('Utile avec de la Mortalité');case'trou':return st.bag.length?U(`+${st.bag.length*25} % avec ta réserve`):I('Garde des cartes en réserve')}
  return I('Un bonus permanent')}
 if('bonus'in q){const b=D.BONUS.find(o=>o.id===q.bonus);if(!b)return null;const w=st.w;
  switch(b.id){case'croc':case'sommeil':{c.drifts.push({tag:null,add:b.fx.add||0,s:b.fx.s});const z1=strain(c),lost=z0.steps.find(x=>!x.rx&&x.us.length===1&&!z1.steps.some(y=>y.n===x.n));if(lost)return X('Éteint '+lost.n);if(b.id==='sommeil')return z0.s.let>0?U('Tes malades vivent plus longtemps'):X('Ta Mortalité est déjà à zéro');return z1.risk.l>z0.risk.l&&z1.risk.l>1?X('Elle tuerait trop vite'):U('+80 % d’infections')}
   case'helice':return I('Pour écrire tes codes ADN');case'greffe':return codons(c).every(o=>o.e)?I('ADN complet : 5 pièces à la place'):U('Un code ADN actif en plus');case'bis':return U('Renforce la carte de ton choix');case'cristal':return U('+50 % d’infections');case'prisme':return I('Une famille au hasard en plus');
   case'dorure':return U('Rapporte 2 pièces par mois');case'surcharge':return z0.s.let>9?X('Ta Mortalité est déjà haute'):U('Infections ×1,6, plus de morts');
   case'teinte':{for(const x of c.build){if(tagsOf(x).includes(st.tint))continue;const o=x.xt;x.xt=st.tint;const d=diff(strain(c));x.xt=o;if(d&&d.k==='up')return d}return I('Ajoute la famille '+D.TN(st.tint||''))}
   case'archives':return(w?.cure||0)>.1?U(`Remède : ${Math.round(w.cure*100)} % puis ${Math.round(w.cure*100-10)} %`):I('Le remède est encore bas');case'pistes':{const n=w?w.h.filter(h=>h.al>=.15).length:0;return n?U(n>1?`${n} pays en alerte se calment`:'Un pays en alerte se calme'):I('Aucun pays n’est en alerte')}
   case'soute':return w&&w.h.every(h=>h.on)?X('Tous les pays sont déjà touchés'):U('3 pays touchés sans voyager');case'prime':return U('+8 pièces tout de suite');case'vol':return U('Une carte gratuite, au hasard');case'caisse':return U('Une relique gratuite, au hasard')}
  const k=Object.keys(b.fx?.s||{})[0];return k?stat(k,b.fx.s[k]):I('Change ta souche')}
 return null}
// ---- partie du jour : même code pour tout le monde, tiré de la date locale, sans réseau
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function dailySeed(d){const r=mul(hash('biorush|jour|'+dayKey(d)));let s='';for(let i=0;i<8;i++)s+=ALPHA[Math.floor(r()*32)];return s.slice(0,4)+'-'+s.slice(4)}
// ---- carnet : records et collection. Fonction pure, appelée après finish(). neufs = ce qui vient d'apparaître
function carnet(c,st,f){const ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?{...x}:{},nb=x=>Number.isFinite(x)&&x>0?x:0,o=c&&c.v===1?c:{},neufs=[];
 const n={v:1,parties:nb(o.parties),best:nb(o.best),nom:typeof o.nom==='string'?o.nom:'',planete:nb(o.planete),mois:nb(o.mois),combo:o.combo&&Number.isFinite(o.combo.g)?{...o.combo}:null,mols:ob(o.mols),rel:ob(o.rel),cores:ob(o.cores),boss:ob(o.boss),eres:ob(o.eres),kits:Array.isArray(o.kits)?D.KITS.map(k=>k.id).filter(k=>k==='std'||o.kits.includes(k)):['std'],jour:ob(o.jour),astres:ob(o.astres),fins:nb(o.fins),st:{},pertes:{}};for(const k of['mois','ok','inf','morts','t','c','p','v','a','b','f'])n.st[k]=nb(o.st?.[k]);for(const k of['time','cure','extinct'])n.pertes[k]=nb(o.pertes?.[k]);
 if(!st)return{c:n,neufs};
 const vu=(k,p,id,v=1)=>{if(!n[k][id])neufs.push(p+':'+id);n[k][id]=Math.max(nb(n[k][id]),v)};
 for(const x of[...st.build,...st.bag,...(st.offer||[]),...(st.pack?.open||[])])vu('mols','mol',x.id);for(const id of[...st.relics,...(st.relicOffer||[])])vu('rel','rel',id);if(st.core)vu('cores','core',st.core);
 if(!f)return{c:n,neufs};
 const b=bossOf(st);if(b)vu('boss','boss',b.id,f.win?2:1); // 1 = vu, 2 = réussi
 if(!f.win)n.parties++;if(!annee(st)){const v=f.win&&f.warp?13:f.win?st.round+1:st.round,[o,k]=st.pd?[n.astres,st.pd]:[n.eres,st.ere];o[k]=Math.max(nb(o[k]),v)}
 n.st.mois++;if(f.win)n.st.ok++;else if(f.cause in n.pertes)n.pertes[f.cause]++;if(f.warp)n.fins++;n.st.inf+=nb(f.gain);n.st.morts+=nb(f.morts);for(const k in f.jeu||{})n.st[k]+=nb(f.jeu[k]);
 if(st.pd!==4&&f.score>n.best){n.best=f.score;n.nom=st.name;neufs.push('record')}n.mois=Math.max(n.mois,st.round);n.planete=Math.max(n.planete,planetOf(st)+1);
 const g=st.log?.combo;if(g&&st.pd!==4&&(!n.combo||g.g>n.combo.g))n.combo={...g};if(st.jour)n.jour[st.jour]=Math.max(nb(n.jour[st.jour]),f.score);
 const kit=(id,ok)=>{if(ok&&!n.kits.includes(id)){n.kits.push(id);neufs.push('kit:'+id)}};
 kit('contre',f.win&&st.round>=3);kit('collec',st.round>=9||(f.win&&st.round===8&&!f.warp));kit('gene',st.round>12||(f.win&&f.warp));return{c:n,neufs}}
// ---- reprise : accepte une sauvegarde v2 ou v3 (texte ou objet), renvoie null si elle est abîmée ou injouable
function restore(o){try{const st=typeof o==='string'?JSON.parse(o):JSON.parse(JSON.stringify(o)),ok=x=>{if(!x)throw 0},num=(...a)=>a.every(x=>typeof x==='number'&&Number.isFinite(x)),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,arr=(a,f)=>Array.isArray(a)&&a.every(f),isTag=t=>T.includes(t);if(st&&typeof st.name==='string')st.name=propre(st.name);const NOM=/^[\p{L}\p{N} -]{1,24}$/u;
 const card=x=>x&&int(x.u,1,1e9)&&D.MOLS.some(m=>m.id===x.id)&&int(x.lv,1,9)&&D.EDITIONS.some(e=>e.id===x.ed)&&(x.xt===null||isTag(x.xt))&&num(x.g),isRel=id=>D.RELICS.some(r=>r.id===id),isCore=id=>D.CORES.some(r=>r.id===id),SK=s=>s&&Object.keys(s).every(k=>k in VOIX&&num(s[k]));
 ok(st&&(st.v===2||st.v===3)&&typeof st.seed==='string'&&st.seed&&normSeed(st.seed)===st.seed&&['core','lab','shop'].includes(st.phase)&&int(st.round,1,1e5)&&NOM.test(st.name)&&arr(st.names,x=>typeof x==='string'));
 if(st.ere===undefined){st.ere='2020';st.an=2026}if(st.pd===undefined)st.pd=0;if(!Array.isArray(st.hist))st.hist=[];st.fou=int(st.fou,1,1e5)?st.fou:0;st.serie=int(st.serie,1,1e5)?st.serie:0;st.ami=int(st.ami,1,1e16)?st.ami:0;ok(int(st.pd,0,4)&&(st.pd?st.an===2026&&st.ere===D.ASTRES[st.pd].ere:ereDe(st)&&int(st.an,ereDe(st).de,ereDe(st).a))&&arr(st.hist,h=>h&&num(h.m,h.s,h.q,h.d,h.c)));
 if(st.v===2){st.v=3;st.kit='std';st.jour=null;st.nom={p:'',r:st.name,s:''};st.vis=[];st.pack=null;st.log={...st.log,by:{},combo:null};st.bosses=newRun(st.seed,'std',2026).bosses}
 ok(D.KITS.some(k=>k.id===st.kit)&&(st.jour===null||/^\d{4}-\d\d-\d\d$/.test(st.jour))&&st.nom&&NOM.test(st.nom.r)&&[st.nom.p,st.nom.s].every(x=>x===''||D.BONUS.some(b=>b.aff===x))&&arr(st.vis,v=>D.BONUS.some(b=>b.vis===v)));
 ok(num(st.money,st.edits)&&int(st.slots,3,6)&&arr(st.build,card)&&arr(st.bag,card)&&st.bag.length<=MAXBAG&&arr(st.relics,isRel)&&arr(st.coreOffer,isCore)&&(st.phase==='core'?st.coreOffer.length:isCore(st.core)));
 // les noms des réactions uniques suivent la langue du jeu
 if(Array.isArray(st.anom)){const A=newRun(st.seed,'std',2026).anom;st.anom=st.anom.map((a,i)=>Array.isArray(a)&&A[i]&&A[i][0]===a[0]&&A[i][1]===a[1]?[a[0],a[1],A[i][2],a[3]]:a)}
 ok(st.rngs&&num(...Object.values(st.rngs))&&st.log&&num(st.log.best)&&st.log.by&&num(...Object.values(st.log.by)));
 ok(arr(st.drifts,d=>d&&(!d.tag||isTag(d.tag))&&num(d.add||0)&&(!d.s||SK(d.s)))&&arr(st.dna,x=>'ATCG'.includes(x)&&x.length===1)&&st.dna.length===12&&st.codons&&Object.values(st.codons).every(e=>Array.isArray(e)&&(e[0]==='x'||e[0]==='add'||e[0]in VOIX)&&num(e[1])));
 ok(arr(st.anom,a=>Array.isArray(a)&&isTag(a[0])&&isTag(a[1])&&typeof a[2]==='string'&&num(a[3]))&&arr(st.events,e=>D.EVENTS.some(x=>x.id===e))&&st.events.length>=120&&arr(st.bosses,e=>D.BOSSES.some(x=>x.id===e))&&st.bosses.length);
 if(st.phase==='shop'){ok(st.w&&num(st.reroll)&&arr(st.offer,card)&&arr(st.relicOffer,isRel)&&(st.bonus===null||arr(st.bonus,b=>D.BONUS.some(x=>x.id===b)))&&(!st.bonus||isTag(st.tint)));ok(st.pack===null||(['mol','rare'].includes(st.pack.k)&&num(st.pack.cost)&&(st.pack.open===null||arr(st.pack.open,card))))}
 if(st.w){const w=st.w;ok(num(w.cure,w.infected,w.deaths,w.touched,w.collapsed,w.days,w.panic,w.lock)&&int(w.start,0,1e3)&&arr(w.h,h=>h&&num(h.N,h.S,h.I,h.D,h.q,h.al))&&w.h.length===world(st).hubs.length)}else ok(st.w===null);
 return st}catch(e){return null}}
root.ENGINE={annee,sauvage,echelle,popN,chaleur:S=>chauffe(S,.12),tir,coupe,phase,CIB,CONV,JUSTE,CHARGES:K.tn,epoque,ereAt,ereDe,peuple,popOf,conseil,PRIME:K.dp,PALIERS:K.pa,ENC:K.enc,AVANCE:K.avp,MISE,gainFou,cibleFou,parier,INV:K.iv,avance,defiOf,immuns,avis,encaisser,peutEnc,portee,MAXCO,bossAhead,quotaOf,dnaOn,pop,targets,cureEta,openPack,takePack,skipPack,sellRelic,why,dailySeed,dayKey,carnet,restore,rename,egg,forecast,worth,peek,arrange,QUOTAS,world,ease,monthOf,planetOf,takeBonus,setName,vec,newSeed,normSeed,newRun,chooseCore,strain,launch,tick,action,finish,buy,buyRelic,buySlot,slotCost,reroll,sellMol,move,swapDna,mutDna,next,quota,bossOf,eventOf,codons,tagsOf,mol,core,cost,sell,MAXBAG};
})(typeof window!=='undefined'?window:globalThis);
