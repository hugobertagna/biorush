// Fabrique la version anglaise du code à partir du français : src/en.json traduit chaque texte, PATCHS règle la grammaire et les nombres.
// Lancé par build.js. manquants() liste les textes encore en français : le test échoue s'il en reste.
const fs=require('fs'),path=require('path');
// textes d'un fichier JS : chaînes et morceaux de gabarits, avec leur position
function textes(s){const out=[],st=[];let i=0,last='';const n=s.length,regex=()=>/[(,=:\[!&|?{};\n+\-*%<>~^]$|\breturn$|\btypeof$/.test(last.trimEnd().slice(-8))||!last.trim();
 while(i<n){const c=s[i];
  if(c==='/'&&s[i+1]==='/'){while(i<n&&s[i]!=='\n')i++;continue}
  if(c==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i)+2;continue}
  if(c==='/'&&regex()){let j=i+1,cl=false;while(j<n){if(s[j]==='\\'){j+=2;continue}if(s[j]==='[')cl=true;else if(s[j]===']')cl=false;else if(s[j]==='/'&&!cl||s[j]==='\n')break;j++}i=j+1;last='x';continue}
  if(c==="'"||c==='"'){let j=i+1;while(s[j]!==c){if(s[j]==='\\')j++;j++}out.push({a:i+1,b:j,q:c,t:s.slice(i+1,j)});i=j+1;last='x';continue}
  if(c==='`'||c==='}'&&st.length&&st[st.length-1]===0){if(c==='}')st.pop();let j=i+1;while(s[j]!=='`'&&!(s[j]==='$'&&s[j+1]==='{')){if(s[j]==='\\')j++;j++}out.push({a:i+1,b:j,q:'`',t:s.slice(i+1,j)});if(s[j]==='`'){i=j+1;last='x'}else{st.push(0);i=j+2;last='{'}continue}
  if(c==='{'&&st.length)st[st.length-1]++;if(c==='}'&&st.length)st[st.length-1]--;
  last=(last+c).slice(-12);i++}
 return out}
const PATCHS={
 data:[["const FAM={}","const FAM={Furtif:'Covert',Lytique:'Lytic',Symbiotique:'Symbiotic',Oxydant:'Oxidizing',Acide:'Acidic','Aérien':'Airborne',Aquatique:'Aquatic','Mutagène':'Mutagenic'}"]],
 engine:[
  ["A=['Résonance','Cascade','Éclipse','Mutinerie','Floraison','Fracture'],B=['azurée','spectrale','primordiale','inverse','boréale','écarlate']","A=['Resonance','Cascade','Eclipse','Mutiny','Bloom','Fracture'],B=['Azure','Spectral','Primordial','Inverse','Boreal','Scarlet']"],
  ["an[i]+' '+pick(r,B)","pick(r,B)+' '+an[i]"],
  [".replace('.',',')",""],
  ["`${z1.tags[t]}e carte ${D.TN(t)}`","`${['','1st','2nd','3rd'][z1.tags[t]]||z1.tags[t]+'th'} ${D.TN(t)} card`"],
  ["`Ajoute d’autres cartes ${D.TN(a)}`","`Add more ${D.TN(a)} cards`"]],
 main:[
  ["s.replace(/double-clique pour/g,'touche deux fois pour').replace(/Clique sur /g,'Touche ').replace(/clique sur /g,'touche ').replace(/Clique\\b/g,'Touche').replace(/clique\\b/g,'touche')","s.replace(/double-click/g,'double-tap').replace(/\\bClick\\b/g,'Tap').replace(/\\bclick\\b/g,'tap')"],
  [".toString().replace('.',',').replace(/,0+$/,'')",".toString().replace(/\\.0+$/,'')"],
  ["m.toLocaleString('fr-FR'","m.toLocaleString('en-US'"],["toLocaleString('fr-FR')","toLocaleString('en-US')"],
  ["f1(n/1e6)+'\\u00a0M'","f1(n/1e6)+'M'"],["f1(n/1e9)+'\\u00a0Md'","f1(n/1e9)+'B'"],
  [".replace(/\\.0$/,'').replace('.',',')",".replace(/\\.0$/,'')"],
  ["n>1?'s':''}`,low","n===1?'':'s'}`,low"],
  ["'par carte '+TN(a)]","'per '+TN(a)+' card']"],
  ["/×|énorme/","/×|huge/"],["/baisse/","/drops/"],["/^Conflit/","/^Clash/"],
  ["CL={t:'tempéré',c:'chaud',f:'froid'}","CL={t:'mild climate',c:'hot climate',f:'cold climate'}"],
  ["function deM(n){n=n.toLowerCase();return(/^[aeiouyâéèêîôûh]/.test(n)?'d’':'de ')+n}","function deM(n){return n}"],
  ["const deV=n=>/^Le /.test(n)?'du '+n.slice(3):(/^[aeiouyâàéèêîïôûh]/i.test(n)?'d’':'de ')+n,aV=n=>/^Le /.test(n)?'au '+n.slice(3):'à '+n;","const deV=n=>'in '+n,aV=deV;"],
  ["const NEUF=/climatisation|réseaux|vol en provenance|marathon|pâtes|papier toilette|feux rouges|distributeurs|robot|autoroute|embouteillage|Sondage|réunion/;","const NEUF=/air conditioning|networks|flight|marathon|pasta|toilet paper|traffic|cash machines|robot|highway|Poll|meeting|elevators/;"],
  ["/bus|papier toilette|journa|billets|boulanger|chèvres|autoroute|radio|standard|savon|pharmacies/","/buses|toilet paper|front page|reporters|cash|baker|goats|highway|radio|switchboard|soap|pharmacies/"],
  ["`Objectif ${deM(D.MONTHS","`Goal for ${deM(D.MONTHS"],
  ["'morts'],[st.log.combo","'deaths'],[st.log.combo"],["mort:'morts',mult","mort:'deaths',mult"],
  ["low(D.MONTHS[Math.min(12,carnet.astres[4]||1)-1])","D.MONTHS[Math.min(12,carnet.astres[4]||1)-1]"]]};
// les mois gardent leur majuscule en anglais
const MOIS=/((?:D\.MONTHS\[(?:[^\[\]]|\[[^\]]*\])*\]|mName\(\)|a\.mois))\.toLowerCase\(\)/g;
const lire=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
function traduire(nom,s){const D=JSON.parse(lire('en.json'));for(const[a,b]of PATCHS[nom]||[]){if(!s.includes(a))throw Error(`langue.js : passage introuvable dans ${nom}.js : ${a.slice(0,90)}`);s=s.split(a).join(b)}
 s=s.replace(MOIS,'$1');const L=textes(s);let o='',p=0;for(const x of L){const t=Object.hasOwn(D,x.t)?D[x.t]:null;if(t===null)continue;if(x.q!=='`'&&t.includes(x.q)&&!x.t.includes(x.q))throw Error('langue.js : guillemet interdit dans : '+t);o+=s.slice(p,x.a)+t;p=x.b}return o+s.slice(p)}
const FAMS=/^(Aérien|Mutagène|Aéro|Xéno|gène|Bré|Néro|Nérovir|Pén|ré|aeiouyéèêâîôûàùëïœæ|Français)$/,FR=/[àâçéèêëîïôûùœÀÂÇÉÈÊÎÔÛŒ«»]|\s[:?!;%](?=\s|$|<)|\b(le|la|les|des|du|de|un|une|et|est|sur|pour|avec|dans|pas|mois|pièces?|pays|aucune?|objectif|cartes?|tu|ton|ta|tes|ce|cette|encore|jours?|morts?|remède|vers|par|au|aux|en|qui|que|sans|sous|vide|quelques|autres?|noms?|chercheurs?|infecter|renouveler|quarantaine|hab|ADN|choisir|garder|jouer|carte|souche|combien|encaisser|vendre|retour)\b/i,IDS=/^(ta|souche|adn|#version[\s\S]*|La Paz|Yaoundé|Océ|Qui|biorush\|jour\||mois|morts|pas|cartes|en-US|en|jour|sous|">\?<\/span>|#mois.*|Bahnschrift.*|"Segoe UI.*|"Franklin.*|(uniform|out vec4)[\s\S]*)$/;
const manquants=(nom,s)=>textes(traduire(nom,s)).map(x=>x.t).filter(t=>!FAMS.test(t)&&!IDS.test(t)&&FR.test(t.replace(/ (?:class|style|data-(?!tip)[\w-]+|id|for|type|role)="[^"]*"?/g,' ').replace(/^[^<>]*"\s*>/,' ')));
module.exports={textes,traduire,manquants};
if(require.main===module)for(const n of ['data','engine','gfx','planet','sky','main']){const l=[...new Set(manquants(n,lire(n+'.js')))];console.log('## '+n,l.length);l.forEach(t=>console.log(JSON.stringify(t.slice(0,220))))}
