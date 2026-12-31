const fs=require('fs'),L=require('./src/langue.js'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
// une seule page, deux langues : l'anglais est tiré du code français par src/langue.js
const SRC=['data','engine','gfx','planet','sky','audio','main'],js=SRC.map(n=>r(`src/${n}.js`)),fr=js.join('\n;'),en=js.map((s,i)=>L.traduire(SRC[i],s)).join('\n;');
const reste=SRC.filter(n=>n!=='audio').flatMap((n,i)=>L.manquants(n,r(`src/${n}.js`)));if(reste.length)console.log('Textes sans anglais : '+reste.length+'\n'+reste.map(t=>'  '+JSON.stringify(t.slice(0,160))).join('\n'));
const out=process.argv[2]||'Biorush.html';fs.writeFileSync(__dirname+'/'+out,r('src/index.html').replace('/*CSS*/',()=>r('src/style.css')).replace('/*FORMES*/',()=>r('build/meshes.js')).replace('/*FR*/',()=>fr).replace('/*EN*/',()=>en));console.log(out,(fs.statSync(__dirname+'/'+out).size/1e6).toFixed(1)+' Mo');
// index.html est la page servie par GitHub Pages
if(!process.argv[2])fs.copyFileSync(__dirname+'/Biorush.html',__dirname+'/index.html');
