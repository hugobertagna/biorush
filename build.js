const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const js=['build/meshes.js','src/data.js','src/engine.js','src/gfx.js','src/planet.js','src/sky.js','src/audio.js','src/main.js'].map(r).join('\n;');
const out=process.argv[2]||'Biorush.html';fs.writeFileSync(__dirname+'/'+out,r('src/index.html').replace('/*CSS*/',()=>r('src/style.css')).replace('/*JS*/',()=>js));console.log(out,(fs.statSync(__dirname+'/'+out).size/1e6).toFixed(1)+' Mo');
// index.html est la page servie par GitHub Pages
if(!process.argv[2])fs.copyFileSync(__dirname+'/Biorush.html',__dirname+'/index.html');
