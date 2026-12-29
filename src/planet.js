// Planète : continents en léger relief, cellules contaminées une à une, nuages, atmosphère et anneaux.
// Couleurs et reliefs sont calculés une seule fois par planète sur la carte graphique, puis relus à chaque image.
(function(){
const TW=2048,TH=1024,NW=512,NH=256,{ll}=GFX;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function noise(r){const P=Float32Array.from({length:4096},r),h=(x,y,z)=>P[(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&4095];
 return(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);const l=(a,b,t)=>a+(b-a)*t;
 return l(l(l(h(X,Y,Z),h(X+1,Y,Z),x),l(h(X,Y+1,Z),h(X+1,Y+1,Z),x),y),l(l(h(X,Y,Z+1),h(X+1,Y,Z+1),x),l(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),x),y),z)}}
// grandes chaînes de montagnes : lon, lat, ..., largeur (degrés), hauteur
const RANGES=[[70,36,80,32,88,28,97,28,5,1],[74,38,88,42,96,48,4,.7],[82,33,98,33,7,.75],[-150,62,-125,55,-116,48,-108,38,-104,24,5,.8],[-76,8,-78,-4,-72,-16,-68,-28,-72,-46,4,.95],[6,45,14,47,3,.75],[-6,32,6,35,3,.6],[38,42,48,41,2.5,.75],[44,38,54,30,4,.65],[59,66,58,52,3,.5],[38,12,40,6,4,.65],[30,0,34,-10,3.5,.5],[28,-29,31,-26,3,.5],[148,-36,151,-30,3,.45],[10,61,16,66,3,.55],[125,64,142,60,6,.55],[158,57,161,60,3,.6],[-42,72,-40,66,8,.8],[-82,35,-74,42,2.5,.4],[137,36,140,38,2,.6],[138,-5,144,-6,2.5,.65],[100,24,108,28,4,.45],[170,-44,173,-42,2,.6],[20,44,24,42,2.5,.45]];
// climats de la Terre : lon, lat, rayon lon, rayon lat
const DESERT=[[10,23,31,8.5],[-6,22,13,8],[48,23,11,9],[60,31,8,4],[72,27,4,4],[60,41,10,4],[83,39,8,3.5],[104,43,13,4.5],[130,-25,14,8],[18,-24,6,6],[-69,-23,3,7],[-69,-45,4,7],[-112,33,8,6],[47,7,4,6]],JUNGLE=[[-62,-4,15,9],[20,0,11,6],[-4,6,12,2.5],[108,3,21,12],[-86,14,6,4],[142,-6,9,5],[80,9,4,4],[95,20,5,6],[-45,-18,3,8]];
const near=(L,lo,la)=>{let b=9;for(const e of L)b=Math.min(b,Math.hypot((lo-e[0])/e[2],(la-e[1])/e[3]));return b};
// 1 désert, 2 savane, 3 prairie, 4 forêt, 5 jungle, 6 taïga, 7 toundra, 8 neige
function biome(lo,la,n,m){const d=near(DESERT,lo,la)+n*.55;if(la<-60||(lo>-62&&lo<-16&&la>59)||la>75+n*8)return 8;if(d<1)return 1;if(d<1.42&&la<40)return 2;if(near(JUNGLE,lo,la)+m*.5<1)return 5;const a=Math.abs(la)+n*9;if(a>65)return 7;if(a>51&&la>0)return 6;if(a<21)return m>.08?3:2;return m>-.02?4:3}
function edt(M,want){const D=new Float32Array(TW*TH),f=new Float32Array(TH),v=new Int32Array(TH),z=new Float32Array(TH+1);
 for(let y=0;y<TH;y++){const k=Math.max(.05,Math.sin((y+.5)/TH*Math.PI)),o=y*TW;let d=1e4;for(let p=0;p<2;p++)for(let x=0;x<TW;x++){d=M[o+x]===want?0:d+1;D[o+x]=d}d=1e4;for(let p=0;p<2;p++)for(let x=TW-1;x>=0;x--){d=M[o+x]===want?0:d+1;if(d<D[o+x])D[o+x]=d}for(let x=0;x<TW;x++){const q=Math.min(900,D[o+x]*k);D[o+x]=q*q}}
 for(let x=0;x<TW;x++){for(let y=0;y<TH;y++)f[y]=D[y*TW+x];let k=0;v[0]=0;z[0]=-1e9;z[1]=1e9;for(let q=1;q<TH;q++){let s;while((s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]))<=z[k])k--;k++;v[k]=q;z[k]=s;z[k+1]=1e9}k=0;for(let q=0;q<TH;q++){while(z[k+1]<q)k++;D[q*TW+x]=Math.sqrt((q-v[k])**2+f[v[k]])}}
 return D}
function build(W){let sd=5;for(const c of W.name)sd=Math.imul(sd,31)+c.charCodeAt(0)|0;const r=rng(sd),n3=noise(r),F=[0,1,2].map(()=>new Float32Array((NW+1)*NH)),earth=!W.land;
 for(let j=0;j<NH;j++){const la=(.5-(j+.5)/NH)*Math.PI,cl=Math.cos(la),sl=Math.sin(la);for(let i=0;i<=NW;i++){const lo=((i%NW)/NW-.5)*6.28319,x=cl*Math.sin(lo),y=sl,z=cl*Math.cos(lo),k=j*(NW+1)+i;
  F[0][k]=n3(x*16+9,y*16,z*16)*.65+n3(x*34,y*34+5,z*34)*.35-.5;F[1][k]=n3(x*16,y*16+31,z*16)*.65+n3(x*34+7,y*34,z*34)*.35-.5;
  let h=1-Math.abs(2*(n3(x*5+3,y*5,z*5)*.7+n3(x*12,y*12,z*12+4)*.3)-1);h=Math.max(0,h-.55)/.45;const ro=n3(x*22,y*22,z*22+8);
  if(earth){const lon=lo*57.2958,lat=la*57.2958;let m=0;for(const R of RANGES){const n=R.length-2,w=R[n],H=R[n+1];let b=99;for(let a=0;a<n-2;a+=2){const dx=R[a+2]-R[a],dy=R[a+3]-R[a+1],kx=cl,px=(lon-R[a])*kx,py=lat-R[a+1],L=(dx*kx)**2+dy*dy,t=Math.max(0,Math.min(1,(px*dx*kx+py*dy)/L));b=Math.min(b,Math.hypot(px-dx*kx*t,py-dy*t))}m=Math.max(m,H*Math.exp(-((b/w)**2)))}h=m*(.72+ro*.56)+(ro>.72?.12:0)}else h=h*(.8+ro*.5);
  F[2][k]=h}}
 const bil=(f,x,y)=>{x=x/TW*NW;y=Math.max(0,Math.min(NH-1.001,y/TH*NH-.5));const X=x|0,Y=y|0,a=x-X,b=y-Y,k=Y*(NW+1)+X,q=k+NW+1;return(f[k]*(1-a)+f[k+1]*a)*(1-b)+(f[q]*(1-a)+f[q+1]*a)*b};
 let B;if(earth){const c=document.createElement('canvas');c.width=TW;c.height=TH;const g=c.getContext('2d',{willReadFrequently:true}),P=(p,col)=>{const q=[];for(let i=0;i<p.length;i+=2)q.push([(p[i]+180)/360*TW,(90-p[i+1])/180*TH]);g.fillStyle=col;g.beginPath();q.forEach((a,i)=>{const b=q[(i+1)%q.length],z=q[(i+q.length-1)%q.length];if(!i)g.moveTo((z[0]*.3+a[0]*.7),(z[1]*.3+a[1]*.7));g.quadraticCurveTo(a[0],a[1],a[0]*.7+b[0]*.3,a[1]*.7+b[1]*.3);g.lineTo(a[0]*.3+b[0]*.7,a[1]*.3+b[1]*.7)});g.fill()};
  GFX.LAND.forEach(p=>P(p,'#fff'));[[47,45,51,47,53,44,53,40,54,37,50,37,49,41],[-92,47,-85,49,-80,45,-83,42,-87,42,-87,46],[31.5,.5,34,.5,34,-2.5,32,-2.5]].forEach(p=>P(p,'#000'));g.fillStyle='#fff';g.beginPath();g.moveTo(0,TH);for(let i=0;i<=60;i++)g.lineTo(i/60*TW,(158+Math.sin(i*.9)*2+Math.sin(i*2.3)*1.5+(i>16&&i<22?-5:0))/180*TH);g.lineTo(TW,TH);g.fill();
  const d=g.getImageData(0,0,TW,TH).data;B=(x,y)=>d[(y*TW+x)*4]>127}
 else{const w=TW/2,h=TH/2,m=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)m[y*w+x]=W.land(ll(90-(y+.5)/h*180,(x+.5)/w*360-180))?1:0;B=(x,y)=>m[(y>>1)*w+(x>>1)]>0}
 const M=new Uint8Array(TW*TH);for(let y=0;y<TH;y++){const cl=Math.max(.15,Math.sin((y+.5)/TH*Math.PI));for(let x=0;x<TW;x++){const X=(Math.round(x+bil(F[0],x,y)*20/cl)+TW)%TW,Y=Math.max(0,Math.min(TH-1,Math.round(y+bil(F[1],x,y)*20)));M[y*TW+x]=B(X,Y)?1:0}}
 // distance à la côte, adoucie pour que le trait de côte ne fasse pas d'escalier
 const out=edt(M,1),ins=edt(M,0),cot=new Float32Array(TW*TH),tm=new Float32Array(TW*TH);for(let k=0;k<cot.length;k++)cot[k]=M[k]?ins[k]:-out[k];
 for(let n=0;n<2;n++){for(let y=0;y<TH;y++)for(let x=0,o=y*TW;x<TW;x++)tm[o+x]=(cot[o+(x?x-1:TW-1)]+2*cot[o+x]+cot[o+(x<TW-1?x+1:0)])*.25;for(let y=0;y<TH;y++){const a=y?-TW:0,b=y<TH-1?TW:0;for(let k=y*TW,e=k+TW;k<e;k++)cot[k]=(tm[k+a]+2*tm[k]+tm[k+b])*.25}}
 const A=new Uint8Array(TW*TH*4),I=new Uint8Array(TW*TH*4),bm=new Uint8Array(TW*TH),G=23,N=2*G+4,q=N*N*N,sx=new Float32Array(q),sy=new Float32Array(q),sz=new Float32Array(q),used=new Map(),list=[],ON=VOIS;
 for(let i=0;i<q;i++){sx[i]=.15+r()*.7;sy[i]=.15+r()*.7;sz[i]=.15+r()*.7}
 const num=o=>{let n=used.get(o);if(n===undefined){n=list.length;used.set(o,n);list.push(o)}return n};
 for(let y=0;y<TH;y++){const la=(.5-(y+.5)/TH)*Math.PI,cl=Math.cos(la),py=Math.sin(la)*G+G+2,iy=py|0;for(let x=0;x<TW;x++){const k=y*TW+x,s=cot[k];A[k*4]=Math.max(0,Math.min(255,Math.round(128+s*3)));if(s<-3)continue;const lo=((x+.5)/TW-.5)*6.28319,px=cl*Math.sin(lo)*G+G+2,pz=cl*Math.cos(lo)*G+G+2,ix=px|0,iz=pz|0;let a=99,b=99,o=0,o2=0;
  for(let u=0;u<27;u++){const X=ix+ON[u],Y=iy+ON[u+27],Z=iz+ON[u+54],mx=X>ix?X-px:X<ix?px-ix:0,my=Y>iy?Y-py:Y<iy?py-iy:0,mz=Z>iz?Z-pz:Z<iz?pz-iz:0;if(mx*mx+my*my+mz*mz>=b)continue;const e=(X*N+Y)*N+Z,dx=X+sx[e]-px,dy=Y+sy[e]-py,dz=Z+sz[e]-pz,d=dx*dx+dy*dy+dz*dz;if(d<a){b=a;o2=o;a=d;o=e}else if(d<b){b=d;o2=e}}
  a=Math.sqrt(a);A[k*4+1]=Math.max(0,Math.min(255,bil(F[2],x,y)*Math.min(1,Math.max(0,s-3)/9)*255));A[k*4+2]=Math.min(255,(Math.sqrt(b)-a)*255);A[k*4+3]=Math.min(255,a*255);const i=num(o),j=num(o2);I[k*4]=i&255;I[k*4+1]=i>>8;I[k*4+2]=j&255;I[k*4+3]=j>>8;
  const n=bil(F[0],x,y),m=bil(F[1],x,y);let g;if(earth)g=biome(lo*57.2958,la*57.2958,n,m);else{const t=Math.abs(py-G-2)/G+n*.5;g=t>.88?8:t>.72?7:n+m>.2?1:n-m>.16?5:m>.05?2:n<-.1?4:3}bm[k]=g}}
 // table des cellules : pays, rang de contamination, hasard. Elles tombent une par une depuis la capitale
 const H=W.hubs.map(h=>ll(h.lat,h.lon)),by=H.map(()=>[]),ct=new Uint8Array(CW*CH*4),D={A,I,bm,ct,by,H,n:H.length,st:new Uint8Array(256*4),f:new Float32Array(H.length),d:new Float32Array(H.length)};
 list.forEach((o,c)=>{const v=[Math.floor(o/N/N)+sx[o],Math.floor(o/N)%N+sy[o],o%N+sz[o]].map(c=>c-G-2),l=Math.hypot(...v);let b=0,d=-2;H.forEach((h,i)=>{const e=h[0]*v[0]+h[1]*v[1]+h[2]*v[2];if(e>d){d=e;b=i}});by[b].push({c,v:v.map(a=>a/l),j:.7+r()*.6});ct[c*4]=b;ct[c*4+2]=Math.floor(r()*255)});
 H.forEach((h,i)=>rank(D,i,h));return D}
const CW=256,CH=128;
// les 27 cases voisines, de la plus proche à la plus lointaine : la recherche s'arrête tôt
const VOIS=(()=>{const L=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)L.push([x,y,z]);L.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));return Int8Array.from([0,1,2].flatMap(k=>L.map(e=>e[k])))})();
function rank(D,i,p){const L=D.by[i];L.map(c=>({c:c.c,d:Math.acos(Math.max(-1,Math.min(1,c.v[0]*p[0]+c.v[1]*p[1]+c.v[2]*p[2])))*c.j})).sort((a,b)=>a.d-b.d).forEach((c,j)=>D.ct[c.c*4+1]=Math.floor(j/L.length*250));D.neuf=1}
// l'infection de la région i part du point cliqué [x,y,z,i], ou de la capitale sans point
function source(D,s){const k=s?s.join():'';if(k===(D.sk||''))return;if(D.si!==undefined)rank(D,D.si,D.H[D.si]);D.sk=k;D.si=s?s[3]:undefined;if(s)rank(D,s[3],s)}
const VS=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}`;
const NO=`precision highp float;precision highp int;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
${GFX.VN}vec2 uv(vec3 v){return vec2(atan(v.x,v.z)/6.2831853+.5,.5-asin(clamp(v.y,-1.,1.))/3.14159265);}
`;
const FB=`float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p.yzx*2.03+7.1;a*=.5;}return s;}
uniform vec2 z;vec3 dirOf(vec2 u){float a=(u.x-.5)*6.2831853,b=(.5-u.y)*3.14159265;return vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a));}
`;
const FS=`#version 300 es
${NO}uniform sampler2D A,I,S,K,T0,L0,N0;uniform mat3 R;uniform float cam,s,time,ht,ring,heat,tw,fut;uniform int aa;uniform vec2 c;uniform vec3 P[8];uniform float cloud;out vec4 o;
const vec3 ink=vec3(.03,.05,.07),red=vec3(.86,.07,.11),fire=vec3(1.,.46,.10),hotc=vec3(1.,.84,.42),L=normalize(vec3(-.55,.62,.56)),RN=normalize(vec3(.28,.9,.34));
const float O=1.030,TX=.0030680;bool need;
// rayon du sol et distance signée à la côte (en radians)
vec2 H(vec3 p){vec4 a=textureLod(A,uv(normalize(p)),0.);return vec2(1.+smoothstep(.500,.532,a.r)*(.006+.023*smoothstep(.05,.95,a.g)),(a.r-.502)*85.*TX);}
float cl(vec3 v,float l){vec2 u=uv(v);return textureLod(K,vec2(u.x+time*.0021,u.y),l).r;}
vec3 rc(float k){return mix(P[4],P[5],vn(vec3(k*13.,7.,1.)))*1.05;}
float ra(float k){return(.30+.65*vn(vec3(k*26.,2.,5.)))*smoothstep(0.,.03,k)*smoothstep(1.,.96,k)*(1.-.9*smoothstep(.03,.015,abs(k-.62)));}
vec4 shade(vec2 f){vec2 q=(f-c)/s;vec3 ro=vec3(0,0,cam),d=normalize(vec3(q,-cam));float tc=-dot(ro,d),m2=cam*cam-tc*tc,m=sqrt(m2),px=tc/(s*cam),hit=1e9;vec4 col=vec4(0);mat3 T=transpose(R);
 if(m<O){float t0=tc-sqrt(O*O-m2),t1=m<1.?tc-sqrt(1.-m2):2.*tc-t0,dm=(t1-t0)/12.,t=t0,tp=t0,clr=1.;bool in_=false;
  for(int i=0;i<14;i++){vec3 p=T*(ro+d*t);vec2 h=H(p);float e=length(p)-h.x;if(e<-1e-4){in_=true;break;}if(h.y>0.)clr=min(clr,e);if(t>=t1)break;tp=t;t=min(t1,t+max(dm,-h.y*.8));}
  if(in_){float a=tp,b=t;for(int i=0;i<5;i++){t=(a+b)*.5;vec3 p=T*(ro+d*t);if(length(p)<H(p).x)b=t;else a=t;}t=b;}
  if(in_||m<1.){hit=t;vec3 w=ro+d*t,p=T*w,v=normalize(p),n=normalize(w),l=T*L;vec2 u=uv(v);vec4 a=textureLod(A,u,0.);float mu=max(0.,-dot(n,d)),pw=t/(s*cam),lod=max(0.,log2(tw/6.2832*pw)-.5*log2(max(mu,.12))-(aa>2?.8:.35));
   float sd=(a.r-.502)*85.*TX/pw,lm=clamp(sd+.5,0.,1.),day0=dot(n,L);bool land=sd>-.5;need=abs(sd)<2.5/max(mu,.25)||m>1.-2.5*px||(land&&mu<.6)||(!land&&clr<.006);
   vec4 al=textureLod(T0,u,lod),nm=textureLod(N0,u,max(0.,lod-1.));vec3 C=al.rgb,E=vec3(0),x=normalize(cross(v,vec3(.01,1.,.02))),y=cross(v,x),nb=normalize(v+(x*(nm.x-.502)+y*(nm.y-.502))*2.1);float dd=dot(nb,l),hot=0.,city=al.a;
   if(land){ivec2 ti=ivec2(int(u.x*2048.)&2047,clamp(int(u.y*1024.),0,1023));ivec4 e=ivec4(texelFetch(I,ti,0)*255.+.5);vec4 c1=texelFetch(L0,ivec2(e.r,e.g),0),c2=texelFetch(L0,ivec2(e.b,e.a),0),g=texelFetch(S,ivec2(int(c1.r*255.+.5),0),0),g2=texelFetch(S,ivec2(int(c2.r*255.+.5),0),0);
    float cell=a.b,wc=clamp(40.*pw/sqrt(max(mu,.2)),.15,.34),sh=.5+.5*min(1.,cell/wc),k1=c1.g*.98+.001,k2=c2.g*.98+.001,i1=step(k1,g.r),i2=step(k2,g2.r),d1=step(k1,g.g),d2=step(k2,g2.g),inf=mix(i2,i1,sh),ded=mix(d2,d1,sh),F=g.r,bord=c1.r!=c2.r?1.:0.,ln=1.-smoothstep(wc*.35,wc*1.25,cell),br=bord*(1.-smoothstep(wc*.7,wc*1.7,cell));
    // de près, la limite entre malades et sains est relue sur 4 points pour rester lisse
    float fs=i1,fc=cell;if(i1!=i2&&cell<.45&&pw<.0026){vec2 tp=u*vec2(2048.,1024.)-.5,tf=fract(tp);ivec2 t4=ivec2(floor(tp));float w4=0.;for(int j=0;j<4;j++){ivec2 q4=ivec2((t4.x+(j&1))&2047,clamp(t4.y+(j>>1),0,1023)),e4=ivec2(texelFetch(I,q4,0).rg*255.+.5);vec4 c4=texelFetch(L0,e4,0);float s4=texelFetch(S,ivec2(int(c4.r*255.+.5),0),0).r>=c4.g*.98+.001?1.:-1.;w4+=s4*texelFetch(A,q4,0).b*((j&1)==1?tf.x:1.-tf.x)*((j>>1)==1?tf.y:1.-tf.y);}inf=smoothstep(-wc*.6,wc*.6,w4);fs=step(0.,w4);fc=abs(w4);}
    // Terre du futur : rues de néon entre les blocs, fenêtres allumées jour et nuit
    if(fut>0.){float nl=exp(-cell*cell*46.),w1=65.*pw/sqrt(max(mu,.2)),gh2=h1(floor(v*190.));vec3 nc=c1.b<.42?vec3(.05,.80,1.):c1.b<.74?vec3(1.,.10,.72):vec3(1.,.58,.10);float al2=(1.-inf)*lm;E+=nc*nl*(.55+.25*sin(time*1.6+c1.b*20.))*al2;E+=mix(vec3(1.,.82,.5),nc,.45)*step(.62,gh2)*(.35+.65*h1(floor(v*190.)+7.))*.55*smoothstep(1.4,.3,w1*3.)*smoothstep(.1,.5,cell)*al2;}
    // un pays touché se teinte, même là où il n'y a pas encore de malades
    float on=step(.001,F)*lm;C=mix(C,C*vec3(.90,.48,.46)+vec3(.05,0.,.01),on*(.30+.22*F)*(1.-inf));city*=1.-inf;
    C=mix(C,vec3(.50,.03,.06),on*br*.42*(1.-inf));
    // quarantaine : hachures nettes et frontière
    if(g.b>.02){float z=abs(fract((f.x+f.y)/(ht*1.7))-.5)*ht*1.7,st=smoothstep(ht*.20+.6,ht*.20-.6,z);C=mix(C,vec3(.80,.94,1.),lm*g.b*(1.-inf*.45)*max(st*.80,br));E+=vec3(.10,.22,.28)*br*g.b*lm;}
    if(inf>0.){float rn=c1.b,few=1.-smoothstep(.45,.66,F),fall=smoothstep(.93,.985,F),nu=a.a,dome=smoothstep(0.,.42,cell),pulse=pow(.5+.5*sin(time*1.7-c1.g*13.+rn*.8),5.),B=1.+.35*(nu<.5?1.:0.)*(.5-nu);
     // rouge plein : membrane sombre, noyau, reflet
     vec3 r1=mix(red,P[7],rn*.55)*mix(.70,1.12,dome)*B;r1=mix(r1,vec3(.42,.01,.05),smoothstep(.27,.20,nu)*.85);r1=mix(r1,vec3(.30,.0,.04),ln*.80);r1+=vec3(.30,.10,.05)*pulse*dome;
     // peu de malades : des points orange qui grouillent
     if(few>0.){vec3 gp=v*66.,gi=floor(gp);float gh=h1(gi);vec3 gc=.5+.20*sin(time*(.7+gh)+vec3(gh*6.3,gh*17.,gh*31.));float gr=66.*pw/sqrt(max(mu,.2)),k=smoothstep(.40+gr*.5,.40-gr*.5,length(gp-gi-gc))*step(gh,.86);vec3 r0=mix(mix(C*.45,vec3(.50,.045,.05),.78),fire,.06+.86*k);r0=mix(r0,vec3(.30,.01,.03),ln*.55);r1=mix(r1,r0,few);E+=fire*k*few*.16*inf*lm;}
     // pays presque entièrement malade : rouge sombre, craquelures qui luisent
     float cr=exp(-cell*cell*22.),em=.55+.30*sin(time*1.3+c2.b*7.+c1.b*7.)+.5*pulse;vec3 r2=mix(vec3(.50,.02,.06),vec3(.66,.04,.07),rn)*mix(.75,1.05,dome);r1=mix(r1,r2,fall*.85);E+=vec3(1.,.24,.06)*cr*em*.62*fall*(1.-ded)*inf*lm;
     // morts : cendre, braises dans les fissures
     vec3 r3=mix(vec3(.105,.085,.09),vec3(.18,.15,.15),rn)*mix(.7,1.15,dome);r1=mix(r1,r3,ded);E+=vec3(.95,.13,.04)*exp(-cell*cell*60.)*em*.60*ded*lm;
     C=mix(C,r1,inf*lm);hot=inf*lm*(1.-.75*ded);}
    // front de propagation : liseré brûlant entre malades et sains
    float fr=abs(i1-i2),fg=exp(-fc*(fs>.5?4.6:7.))*fr,fresh=mix(i2*smoothstep(.05,0.,g2.r-k2)*step(g2.r,.995),i1*smoothstep(.05,0.,F-k1)*step(F,.995),sh);float fp=.80+.20*sin(time*2.6+c1.b*5.);C=mix(C,fire,fresh*lm*.55*(1.-ded));E+=(fire*fg*.85+hotc*pow(fg,3.)*.75)*fp*lm+fire*fresh*.18*fp*lm;
    // sélection
    float se=g.a*(1.-smoothstep(.5,0.,lm));C=mix(C,vec3(1.,.96,.90),se*(.40*(1.-inf*.5)+.55*br));E+=vec3(.55,.52,.48)*br*se*lm;
   }
   C=mix(C,ink,.42*smoothstep(1.5,.3,abs(sd-.4)));
   if(in_){float oc=0.;for(int i=1;i<4;i++){vec3 z=p+l*(.013*float(i));oc=max(oc,(H(z).x-length(z))/(.004*float(i)));}C*=1.-.32*clamp(oc,0.,1.);}
   float cm=0.,cs=0.;vec3 cc=vec3(1);
   if(cloud>0.){float cll=max(0.,lod-1.);cs=cl(normalize(v+l*.022),cll+1.);C*=1.-.42*cs*(1.-.5*hot);float e2=1.0004*1.026*1.026-m2;vec3 cw=ro+d*(tc-sqrt(max(0.,e2))),cv=normalize(T*cw);float k=cl(cv,cll),k2=cl(normalize(cv+l*.014),cll);cm=k*.94*(1.-.76*hot)*smoothstep(0.,.25,mu+.05);cc=mix(vec3(.74,.80,.90),vec3(1.,.995,.98),clamp(.72+(k-k2)*2.2,0.,1.));}
   float dl=dd+(day0-dd)*.25,day=smoothstep(-.14,.62,dl),dc=smoothstep(-.14,.55,day0);vec3 raw=C;
   if(ring>0.){float b=-dot(w,RN)/dot(L,RN);if(b>0.){float r=length(w+L*b),k=(r-1.32)/.54;if(k>0.&&k<1.)day*=1.-.62*ra(k);}if(ring<.7)day=max(day,.34);}
   C*=mix(vec3(.050,.072,.125),vec3(1.13,1.08,1.0),day);C+=raw*hot*(1.-day)*.40;
   if(lm<1.){vec3 h=normalize(L-d);float sp=max(dot(n,h),0.);C+=(1.-lm)*vec3(1.,.92,.76)*(.42*pow(sp,340.)+.17*pow(sp,38.))*smoothstep(0.,.2,day0);}
   C+=vec3(1.,.72,.36)*city*(1.-smoothstep(-.16,.10,day0))*1.25+E*mix(1.15,.88,day);
   C=mix(C,cc*mix(vec3(.055,.075,.13),vec3(1.05,1.03,1.),dc),cm);
   float tr=exp(-day0*day0*46.);C+=vec3(.13,.045,.01)*tr*(.35+.65*cm);
   // l'air : voile coloré qui s'épaissit vers le bord
   float rim=1.-mu,su=smoothstep(-.30,.55,day0);vec3 air=mix(P[6],vec3(1.),.10);C=mix(C,air*(.12+.95*su),clamp(.04*su+.74*pow(rim,4.4)*(.20+.80*su),0.,.92));
   col=vec4(C,1.);}}
 if(ring>0.){float t=-dot(ro,RN)/dot(d,RN);vec3 w=ro+d*t;float r=length(w);if(t<hit&&r>1.32&&r<1.86){float k=(r-1.32)/.54,A0=ra(k)*(hit<1e8?(ring-.5)*2.:1.),b=dot(w,L);vec3 C=rc(k),z=w-L*b;if(b<0.)C*=.16+.84*smoothstep(.97,1.03,length(z));col=vec4(mix(col.a>0.?col.rgb:C,C,A0),max(col.a,A0));need=true;}}
 // halo : liseré d'air bleu, puis lueur rouge quand la planète tombe malade
 float ed=smoothstep(1.+.8*px,1.-.8*px,m);if(col.a<.01||(ed<1.&&col.a>=1.&&ring<.5)){float z=max(0.,m-1.),li=.16+.95*smoothstep(-.75,.75,dot(normalize(q+1e-5),normalize(L.xy))),pu=1.+.10*sin(time*1.5)*heat;vec3 h=mix(P[6],vec3(1.),.35*exp(-z*60.));float k1=exp(-z*42.)*.88*li,k2=exp(-z*(9.-2.5*heat))*mix(.20*li,.62*pu*(.45+.55*li),heat);k2*=smoothstep(.74,.25,z);vec3 hh=mix(h,vec3(.95,.10,.12),heat);float k=min(1.,k1+k2);if(k>.004){vec4 ha=vec4((h*k1+hh*k2)/(k1+k2),k);if(col.a<.01)col=ha;else if(m>1.-px&&hit>1e8)col=ha;}need=need||abs(m-1.)<2.5*px;}
 return col;}
// les points supplémentaires ne servent qu'aux bords : l'intérieur est déjà lissé par le calcul
void main(){need=false;vec4 k=shade(gl_FragCoord.xy);if(need&&aa>1){bool n0=true;vec3 C=k.rgb*k.a;float a=k.a;int N=aa;for(int i=1;i<4;i++){if(i>=N)break;vec2 j=N==2?vec2(.42,.42):i==1?vec2(.5,.17):i==2?vec2(-.33,.42):vec2(-.08,-.5);vec4 e=shade(gl_FragCoord.xy+j);C+=e.rgb*e.a;a+=e.a;}k=vec4(C/max(a,1e-4),a/float(N));}if(k.a<.004)discard;o=vec4(k.rgb+(h1(vec3(gl_FragCoord.xy,3.))-.5)/255.,k.a);}`;
// nuages : dépressions en spirale, bandes de latitude, filaments (r)
const BK=`#version 300 es
${NO}${FB}out vec4 o;
void main(){vec3 v=dirOf(gl_FragCoord.xy/z),w=v;float arm=0.;
 for(int i=0;i<7;i++){float fi=float(i),sg=i%2==0?1.:-1.,la=sg*(.42+.55*h1(vec3(fi,2.,7.))),lo=fi*2.9+h1(vec3(fi,5.,1.));vec3 c=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));float r=.085+.075*h1(vec3(fi,8.,3.)),d=length(v-c)/r,k=exp(-d*d*1.4);if(k<.002)continue;float a=sg*2.3*k;w=mix(w,c*dot(c,w)*(1.-cos(a))+w*cos(a)+cross(c,w)*sin(a),1.);vec3 x=normalize(cross(c,vec3(0,1,0))),y=cross(c,x);float th=atan(dot(v,y),dot(v,x));arm+=k*((.5+.5*cos(th*2.-sg*log(d+.15)*2.6))*smoothstep(.02,.3,d)-.30);}
 vec3 q=w*vec3(1.,1.75,1.);vec3 wp=vec3(fb(q*2.1),fb(q*2.1+11.),fb(q*2.1+23.))-.48;float n=fb(q*2.5+wp*2.4+3.),dt=fb(q*10.+wp*5.),fi=fb(w*vec3(26.,44.,26.)+wp*9.),la=asin(v.y);
 float band=.055*exp(-pow((abs(la)-.92)/.30,2.))+.05*exp(-pow((la-.08)/.13,2.))-.055*exp(-pow((abs(la)-.44)/.17,2.));
 float cv=n*.70+dt*.24+fi*.12+band+arm*.17;float k=smoothstep(.545,.70,cv);k=k*(.62+.55*smoothstep(.36,.60,fi*.55+dt*.45));k=max(k,.30*smoothstep(.50,.64,fb(w*vec3(5.,13.,5.)+wp*6.))*smoothstep(.45,.56,cv));o=vec4(clamp(k,0.,1.),dt,fi,1.);}`;
// carte des couleurs (md 0, lumières des villes en alpha) et carte des reliefs (md 1)
const BC=md=>`#version 300 es
#define MD ${md}
${NO}${FB}uniform sampler2D A,B0;uniform vec3 P[8],B[8];out vec4 o;
float hh(vec3 v){vec4 a=textureLod(A,uv(v),0.);float l=smoothstep(.50,.53,a.r);return l*(a.g*(.80+.5*vn(v*60.))+.15*fb(v*34.)+.05*vn(v*150.));}
vec3 bio(vec2 u){int b=int(texelFetch(B0,ivec2(int(floor(u.x*2048.))&2047,clamp(int(u.y*1024.),0,1023)),0).r*255.+.5);return b==0?vec3(-1):B[b-1];}
void main(){vec2 u=gl_FragCoord.xy/z;vec3 v=dirOf(u);
#if MD==1
 vec3 x=normalize(cross(v,vec3(.01,1.,.02))),y=cross(v,x);const float e=.0034;vec2 g=vec2(hh(normalize(v-x*e))-hh(normalize(v+x*e)),hh(normalize(v-y*e))-hh(normalize(v+y*e)));o=vec4(clamp(g*.9+.502,0.,1.),0.,1.);
#else
 vec4 a=textureLod(A,u,0.);float D=(.502-a.r)*85.,n1=fb(v*9.),n2=fb(v*31.+n1*2.),n3=fb(v*110.),pol=abs(v.y);vec3 C;
 vec3 deep=P[0]*vec3(.58,.66,.80),mid=P[0]*vec3(1.,1.04,1.10);vec3 oc=mix(mid,deep,smoothstep(5.,40.,D+(n1-.48)*30.));oc=mix(oc,mid*1.10,.50*smoothstep(.42,.70,fb(v*4.+n1*1.6+5.)));oc=mix(oc,P[1],clamp(exp(-max(D,0.)/(2.6+9.*max(0.,n1-.36)))*.92,0.,1.));oc=mix(oc,mix(P[1],P[5],.45),.65*exp(-max(D,0.)/1.1));oc*=.95+.10*n2;
 oc=mix(oc,P[5]*vec3(.93,.97,1.),smoothstep(.955,.972,pol+(n2-.48)*.05)*.95);
 C=oc;float city=0.;
 if(D<1.){vec3 s=vec3(0);float k=0.,cs=max(.12,sqrt(1.-v.y*v.y));for(int i=0;i<9;i++){float q=float(i)*2.4,r=sqrt(float(i)/9.)*5.5;vec2 j=(vec2(cos(q),sin(q))*r+(vec2(vn(v*70.),vn(v*70.+9.))-.5)*11.)*vec2(1./cs/2048.,1./1024.);vec3 b=bio(u+j);if(b.x>=0.){s+=b;k+=1.;}}
  vec3 l=k>0.?s/k:B[2];float gr=dot(l,vec3(.35,.5,.15));l=mix(vec3(gr),l,1.16);l*=.76+.30*n1+.36*(n3-.48)+.24*n2;l=mix(l,l*vec3(1.10,1.0,.80),smoothstep(.48,.62,fb(v*17.+3.))*.6);
  float h=a.g+(n3-.48)*.22;l=mix(l,P[3]*(.72+.6*n3),smoothstep(.22,.46,h)*.62);l=mix(l,P[4]*(.70+.6*n3),smoothstep(.46,.66,h)*.85);l=mix(l,P[5],smoothstep(.76,.92,h+max(0.,pol-.45)*.5)*.95);
  l=mix(l,mix(l,B[0],.6),.5*smoothstep(3.,0.,-D));C=mix(oc,l,smoothstep(.5,-.5,D));
  city=smoothstep(.60,.80,vn(v*150.))*smoothstep(.44,.64,vn(v*19.)*.6+vn(v*44.)*.4)*smoothstep(.93,.80,pol)*(1.-smoothstep(.3,.6,a.g))*step(D,-.6);city+=.10*smoothstep(.50,.68,vn(v*19.)*.6+vn(v*44.)*.4)*step(D,-.6)*smoothstep(.93,.80,pol);}
 o=vec4(clamp(C,0.,1.),min(1.,city));
#endif
}`;
const Q=GFX.Gfx.prototype;
Q.planetInit=function(){const g=this.g,L=(f,un)=>GFX.lazy(g,VS,f,un),c=['A','B0','P','B','z'];this.pl={f:L(FS,['A','I','S','K','T0','L0','N0','R','cam','s','time','ht','ring','heat','aa','c','P','cloud','tw','fut']),c0:L(BC(0),c),c1:L(BC(1),c),b:L(BK,['z']),v:g.createVertexArray(),t:new Map(),w:g.getParameter(g.MAX_TEXTURE_SIZE)>=4096?4096:2048}};
Q.planet=function(D,view,R,pal,o={}){const g=this.g;if(g.isContextLost())return;g.activeTexture(g.TEXTURE0);
 if(!this.pret())return;
 const tex=(d,w,h,f,i=g.RGBA,e=g.RGBA)=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,i,w,h,0,e,g.UNSIGNED_BYTE,d);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,f===g.NEAREST?f:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return x};
 // dessine une fois un programme dans une texture avec niveaux de détail
 const bake=(P,w,h,set)=>{const x=tex(null,w,h,g.LINEAR_MIPMAP_LINEAR),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,x,0);g.viewport(0,0,w,h);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.SCISSOR_TEST);g.useProgram(P.p);g.uniform2f(P.u.z,w,h);g.bindTexture(g.TEXTURE_2D,null);set&&set();g.bindVertexArray(this.pl.v);g.drawArrays(g.TRIANGLES,0,3);g.bindFramebuffer(g.FRAMEBUFFER,null);g.deleteFramebuffer(f);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,x);g.generateMipmap(g.TEXTURE_2D);g.enable(g.DEPTH_TEST);g.viewport(0,0,this.cv.width,this.cv.height);return x};
 const X=this.pl;if(!X.k)X.k=bake(X.b,2048,1024);const P8=pal.slice(0,8).flatMap(GFX.hex);source(D,o.src);
 let t=X.t.get(D);if(!t){for(const[k,o]of X.t)if(X.t.size>1){o.forEach(x=>g.deleteTexture(x));X.t.delete(k)}
  const a=tex(D.A,TW,TH,g.LINEAR),b=tex(D.bm,TW,TH,g.NEAREST,g.R8,g.RED),mk=(q,w)=>bake(q,w,w/2,()=>{const u=q.u;g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,b);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,a);g.uniform1i(u.A,0);g.uniform1i(u.B0,1);g.uniform3fv(u.P,P8);g.uniform3fv(u.B,pal.slice(8).flatMap(GFX.hex))});
  const al=mk(X.c0,X.w),nm=mk(X.c1,2048);g.deleteTexture(b);t=[a,tex(D.I,TW,TH,g.NEAREST),al,nm,tex(D.ct,CW,CH,g.NEAREST),tex(D.st,256,1,g.NEAREST)];D.neuf=0;X.t.set(D,t)}
 g.useProgram(X.f.p);const U=X.f.u;t.forEach((x,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x)});g.texSubImage2D(g.TEXTURE_2D,0,0,0,256,1,g.RGBA,g.UNSIGNED_BYTE,D.st);if(D.neuf){D.neuf=0;g.activeTexture(g.TEXTURE4);g.texSubImage2D(g.TEXTURE_2D,0,0,0,CW,CH,g.RGBA,g.UNSIGNED_BYTE,D.ct)}
 ['A','I','T0','N0','L0','S','K'].forEach((n,i)=>g.uniform1i(U[n],i));g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_2D,X.k);
 const d=this.d,ex=view.s*d*(o.ring?2.05:1.75),cx=view.x*d,cy=(this.h-view.y)*d;g.uniformMatrix3fv(U.R,false,R);g.uniform1f(U.cam,view.cam);g.uniform1f(U.s,view.s*d);g.uniform1f(U.time,o.time||0);g.uniform1f(U.ht,6*d);g.uniform1f(U.ring,+o.ring||0);g.uniform1f(U.heat,o.heat||0);g.uniform1f(U.tw,X.w);g.uniform1i(U.aa,Math.min(this.q||4,d>=1.75?2:4));g.uniform2f(U.c,cx,cy);g.uniform3fv(U.P,P8);g.uniform1f(U.fut,o.fut||0);g.uniform1f(U.cloud,o.cloud?1:0);
 g.enable(g.SCISSOR_TEST);g.scissor(Math.floor(cx-ex),Math.floor(cy-ex),Math.ceil(ex*2),Math.ceil(ex*2));g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindVertexArray(X.v);g.drawArrays(g.TRIANGLES,0,3);g.disable(g.BLEND);g.disable(g.SCISSOR_TEST);g.enable(g.DEPTH_TEST);g.activeTexture(g.TEXTURE0)};
// point de la planète sous le curseur : {v, i} ou null
const pick=(D,view,R,x,y)=>{const q=[(x-view.x)/view.s,(view.y-y)/view.s,-view.cam],l=Math.hypot(...q),d=q.map(a=>a/l),b=view.cam*d[2],m2=view.cam**2-b*b;if(m2>1.024)return null;const t=-b-Math.sqrt(1.024-m2),w=[d[0]*t,d[1]*t,view.cam+d[2]*t],v=[0,3,6].map(i=>R[i]*w[0]+R[i+1]*w[1]+R[i+2]*w[2]),n=Math.hypot(...v),u=v.map(a=>a/n),X=Math.min(TW-1,Math.floor((Math.atan2(u[0],u[2])/6.2831853+.5)*TW)),Y=Math.min(TH-1,Math.floor((.5-Math.asin(u[1])/Math.PI)*TH)),k=Y*TW+X;return D.A[k*4]<120||!D.bm[k]?null:{v:u,i:D.ct[(D.I[k*4]|D.I[k*4+1]<<8)*4]}};
GFX.planet={build,pick};
})();
