// Joue au jeu dans un vrai Chrome sans fenêtre. Usage : node test/play.js scenario.js
// scenario.js : module.exports = async g => { await g.open({w:1440,h:810}); await g.eval('…'); await g.wait(1000); await g.shot('x.png') }
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),http=require('http');
const ROOT=path.resolve(__dirname,'..'),T={'.html':'text/html; charset=utf-8','.mp3':'audio/mpeg','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
const BIN=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
const sleep=t=>new Promise(r=>setTimeout(r,t));
async function run(fn){
 const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port,dir=fs.mkdtempSync(path.join(os.tmpdir(),'biorush-'));
 const p=spawn(BIN,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--mute-audio','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--ignore-gpu-blocklist','about:blank'],{stdio:'ignore'});
 let ws;const errors=[];
 try{
  const pf=path.join(dir,'DevToolsActivePort');for(let i=0;i<150&&!fs.existsSync(pf);i++)await sleep(100);await sleep(200);
  const dp=fs.readFileSync(pf,'utf8').split('\n')[0];const t=(await(await fetch(`http://127.0.0.1:${dp}/json`)).json()).find(x=>x.type==='page');
  ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let id=0;const pend=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){pend.get(m.id)?.(m);pend.delete(m.id)}else if(m.method==='Runtime.exceptionThrown'){const d=m.params.exceptionDetails;errors.push((d.exception?.description||d.text)+' @'+d.lineNumber)}else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push('console: '+m.params.args.map(a=>a.value||a.description).join(' '))};
  const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pend.set(n,m=>m.error?j(Error(m.error.message)):r(m.result));ws.send(JSON.stringify({id:n,method,params}))});
  await send('Runtime.enable');await send('Page.enable');
  const g={errors,wait:sleep,
   size:(w,h,mobile=false)=>send('Emulation.setDeviceMetricsOverride',{width:w,height:h,screenWidth:w,screenHeight:h,deviceScaleFactor:mobile?2:1,mobile,screenOrientation:w>h?{type:'landscapePrimary',angle:90}:{type:'portraitPrimary',angle:0}}),
   open:async({w=1440,h=810,page='Biorush.html',lang=process.env.BIOLANG||'fr',query='?lang='+lang,mobile=false}={})=>{await g.size(w,h,mobile);await send('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:5});await send('Page.navigate',{url:`http://127.0.0.1:${port}/${page}${query}`});for(let i=0;i<100;i++){await sleep(100);if(await g.eval('!!window.BIO&&document.readyState==="complete"').catch(()=>0))break}await g.eval('window.q=s=>document.querySelector(s);window.qa=s=>[...document.querySelectorAll(s)];1');await sleep(600)},
   eval:async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true,replMode:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value},
   click:async s=>{const b=await g.eval(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return null;const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`);if(!b)throw Error('introuvable : '+s);await g.mouse('mouseMoved',...b);await g.mouse('mousePressed',...b);await g.mouse('mouseReleased',...b)},
   // appui du doigt : sur un élément, ou à un point de la page
   tap:async(s,y)=>{let b=[s,y];if(typeof s==='string'){b=await g.eval(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return null;e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return[x,y,e===t||e.contains(t)]})()`);if(!b)throw Error('introuvable : '+s);if(!b[2])throw Error('recouvert : '+s)}await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b[0],y:b[1]}]});await sleep(40);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})},
   mouse:(type,x,y)=>send('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:1}),
   key:async k=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:k});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:k})},
   until:async(x,ms=30000)=>{const t=Date.now();while(Date.now()-t<ms){if(await g.eval(x).catch(()=>0))return true;await sleep(150)}throw Error('jamais vrai : '+x)},
   shot:async f=>{const r=await send('Page.captureScreenshot',{format:/\.jpe?g$/.test(f)?'jpeg':'png'});fs.mkdirSync(path.dirname(path.resolve(f)),{recursive:true});fs.writeFileSync(f,Buffer.from(r.data,'base64'))},
   coupe:()=>{srv.closeAllConnections?.();srv.close()},
   fps:()=>g.eval('await new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<1500?requestAnimationFrame(f):r(Math.round(n/1.5))};f()})')};
  return await fn(g);
 }finally{try{ws?.close()}catch{}p.kill();srv.close();srv.closeAllConnections?.();await sleep(300);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
}
module.exports=run;
if(require.main===module)run(require(path.resolve(process.argv[2]))).then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
