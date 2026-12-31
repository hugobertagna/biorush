// Rendu WebGL2 sans dépendance : maillages Blender.
(function(){
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
// Attributs : p = position et (matière + 8*poids d'ondulation), n = normale et occlusion cuite dans Blender.
// Matières : 0 corps, 1 principale, 2 accent, 3 clair, 4 membrane, 5 lumineux, 6 sombre, 7 métal.
const VS=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec4 n;uniform mat3 R;uniform vec3 T;uniform float K,cam,E,t,cell;uniform vec4 V;uniform vec3 C[4];uniform vec2 ed;
out vec3 N,P,O,co;out vec4 m;out float ao;
void main(){int w=int(p.w+.5),M=w&7;float a=float(w>>3)/15.;vec3 q=p.xyz/32767.*1.3,L=n.xyz;
q+=a*.13*vec3(sin(t*2.1+q.y*5.+q.z*3.),sin(t*2.7+q.x*6.+q.z*4.),sin(t*2.3+q.x*5.-q.y*4.))*(.35+.65*a);
float b=sin(t*1.5)*.02*cell;q*=vec3(1.+b,1.-b*.7,1.+b);q+=L*cell*.009*sin(t*1.9+dot(q,vec3(4.,3.,5.)));
if(ed.x==3.)q.x+=ed.y*.09*sign(sin(q.y*9.+floor(t*17.)*2.));
O=q;N=R*L;P=N*E+R*q*K+T;ao=n.w;
co=M<4?C[M]*C[M]:M==4?mix(C[1]*C[1],C[0]*C[0],.12):M==5?mix(C[2]*C[2],vec3(1.,.95,.8),.2):M==6?C[1]*C[1]*.10+.006:mix(C[1]*C[1],C[2]*C[2],.45);
co=max(vec3(0.),mix(vec3(dot(co,vec3(.3,.55,.15))),co,1.32));
m=vec4(M==4,M==5,M==7,M==6);float z=cam-P.z;gl_Position=vec4(P.x*V.x+V.z*z,P.y*V.y+V.w*z,(-P.z*.2)*z/cam,z);}`;
const FS=`#version 300 es
precision highp float;in vec3 N,P,O,co;in vec4 m;in float ao;uniform mat3 R;uniform vec3 C[4];uniform float E,cam,t,cell,pas;uniform vec2 ed;out vec4 o;
float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
// bruit et sa pente
vec4 nd(vec3 x){vec3 i=floor(x),w=fract(x),u=w*w*(3.-2.*w),d=6.*w*(1.-w);float a=h3(i),b=h3(i+vec3(1,0,0)),c=h3(i+vec3(0,1,0)),e=h3(i+vec3(1,1,0)),f=h3(i+vec3(0,0,1)),g=h3(i+vec3(1,0,1)),h=h3(i+vec3(0,1,1)),j=h3(i+vec3(1,1,1));
float k1=b-a,k2=c-a,k3=f-a,k4=a-b-c+e,k5=a-c-f+h,k6=a-b-f+g,k7=-a+b+c-e+f-g-h+j;
return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
float bx(vec2 p,vec2 c,vec2 s,float e){vec2 d=abs(p-c)-s;return smoothstep(e,-e,max(d.x,d.y));}
// studio imaginaire : grande fenêtre en haut à gauche, bandeau à droite, sol clair
vec3 env(vec3 r){vec2 q=r.xy/(1.+max(r.z,-.6));return vec3(1.,.98,.94)*1.5*bx(q,vec2(-.42,.5),vec2(.15,.18),.09)+vec3(.8,.92,1.)*.55*bx(q,vec2(.72,.12),vec2(.05,.42),.06)+vec3(.30,.33,.36)*smoothstep(-.2,.9,r.y)+vec3(.20,.15,.13)*smoothstep(-.2,-.9,r.y);}
void main(){if(E>0.){o=vec4(.81,.12,.19,1.);return;}
vec3 n=normalize(N),e=normalize(vec3(0.,0.,cam)-P),c=co;bool bk=!gl_FrontFacing;if(bk)n=-n;
float me=step(.5,m.x),lu=smoothstep(.4,.6,m.y),mt=smoothstep(.4,.6,m.z);if(ed.x==4.){mt=1.-lu;c=mix(vec3(.95,.52,.07),vec3(1.,.72,.22),dot(co,vec3(.33)));}
vec4 a=nd(O*5.5),b=nd(O*17.);float g=(a.x-.5)*.7+(b.x-.5)*.3,k=mix(.55,1.,cell);
if(ed.x==1.){vec3 f=normalize(floor(n*2.6+.5)+.001);n=normalize(mix(n,f,.65));}else n=normalize(n-R*(a.yzw*.055+b.yzw*.022)*k*(1.-lu)*(1.-.7*me));
float nv=clamp(dot(n,e),0.,1.),fr=pow(1.-nv,2.5),A=mix(ao*ao,1.,me);c*=1.+g*.2*k;vec3 sat=c*c/(dot(c,vec3(.33))+.05);
vec3 l=normalize(vec3(-.5,.72,.62));float d=dot(n,l),w=clamp((d+.45)/1.45,0.,1.);
// matière : cœur sombre et saturé, bord clair, lumière qui traverse
float w2=w*w*(3.-2.*w);vec3 q=c*(.17+1.22*w2)*mix(vec3(1.),mix(sat*1.25+.06,vec3(1.),.35),1.-w);
q=mix(q,q*mix(vec3(.62),sat+.25,.4),nv*nv*cell*.75);
q+=sat*.42*pow(clamp(dot(e,-normalize(l+n*.35))*.5+.62,0.,1.),3.)*(1.-nv);
q*=mix(mix(sat*.35,vec3(.10),.5),vec3(1.),A);
q+=(sat*.75+c*.55+.05)*fr*(.30+.70*A)*mix(.6,1.2,cell);
q+=(1.-c*.6)*vec3(.42,.72,1.)*.62*pow(clamp(dot(n,normalize(vec3(.75,-.55,.05))),0.,1.),2.)*fr*2.*A;
vec3 r=reflect(-e,n),s=env(r);float F=.045+.75*pow(1.-nv,5.);
q=mix(q,c*(s*2.1+.16+.75*w*w)+fr*c,mt*.92);q+=s*mix(F*3.2,.12,mt)*mix(.35,1.,A)*(1.-lu*.7);
float hl=max(dot(n,normalize(l+e)),0.);q+=(vec3(1.,.98,.95)*.62*smoothstep(.35,.75,pow(hl,150.))+(c*.5+.12)*.34*pow(hl,14.))*A*(1.-lu);
float pu=.5+.5*sin(t*2.2);q=mix(q,c*(.92+.28*pu*cell)+.42*c*nv+vec3(.22,.15,.05)*nv*nv,lu);
float al=1.;
if(me>.5){if(pas<.5){q=c*mix(.26,.75,fr)*(.6+.6*w)+sat*.14;}else{al=clamp(.17+.75*fr+.10*g+dot(s,vec3(.33))*.30,0.,.96);q=c*(.30+.55*w)+(c*1.1+.18)*fr*1.15+s*(.22+F*2.);}}
q*=mix(.62,1.,smoothstep(-1.5,.7,P.z));
if(ed.x==1.){q=mix(q,vec3(dot(q,vec3(.33)))*vec3(.75,1.08,1.2)+.05,.42)+.16*fr*vec3(.6,1.,1.)+.10*(.5+.5*cos(6.28*(nv*1.6+vec3(0.,.33,.67))))*fr*2.;}
else if(ed.x==2.){float z=.5+.5*sin(t*3.14);vec2 u=fract(gl_FragCoord.xy/7.)-.5;q=q*vec3(.8,1.02,.72)+vec3(.30,.95,.06)*(fr*(.55+.55*z)+.13*smoothstep(.30,.18,length(u))*(.4+z));}
else if(ed.x==3.){q=q*.9+fr*1.1*mix(vec3(1.,.06,.12),vec3(.02,.85,1.),smoothstep(-.25,.25,n.x))+.05;}
q=q/(1.+.16*max(q.r,max(q.g,q.b)));o=vec4(sqrt(clamp(q,0.,1.)),al);}`;
function prog(g,v,f){const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);const u={};for(const n of['R','T','K','cam','V','C','E','t','cell','pas','ed'])u[n]=g.getUniformLocation(p,n);return{p,u}}
// Programme compilé en arrière-plan : rien n'est interrogé avant la fin, la page reste donc fluide. pret() dit s'il est utilisable
function lazy(g,v,f,un){const p=g.createProgram(),hs=[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]].map(([t,s])=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(p,h);return h});g.linkProgram(p);const x=g.getExtension('KHR_parallel_shader_compile'),o={p,u:null,n:0};
 o.pret=()=>{if(o.u)return true;if(g.isContextLost()||(x?!g.getProgramParameter(p,x.COMPLETION_STATUS_KHR):o.n++<3))return false;if(!g.getProgramParameter(p,g.LINK_STATUS)){if(g.isContextLost())return false;throw Error(hs.map(h=>g.getShaderInfoLog(h)).join('\n')||g.getProgramInfoLog(p))}o.u={};for(const n of un)o.u[n]=g.getUniformLocation(p,n);const l=g.getUniformLocation(p,'NT');if(l){g.useProgram(p);g.uniform1i(l,7)}return true};return o}
// bruit de valeur lu dans une petite texture 3D : beaucoup plus court à compiler qu'un bruit calculé
const VN='uniform highp sampler3D NT;float vn(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(NT,(i+f+.5)/64.,0.).r;}\n';
function bruit(g){const n=64**3,d=new Uint8Array(n);let s=7;for(let i=0;i<n;i++){s=Math.imul(s,1664525)+1013904223|0;d[i]=s>>>24}const t=g.createTexture();g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_3D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage3D(g.TEXTURE_3D,0,g.R8,64,64,64,0,g.RED,g.UNSIGNED_BYTE,d);g.pixelStorei(g.UNPACK_ALIGNMENT,4);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.REPEAT],[g.TEXTURE_WRAP_R,g.REPEAT]])g.texParameteri(g.TEXTURE_3D,k,v);g.activeTexture(g.TEXTURE0)}
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const cache={},FIT={},CELL=new Set(['bacterie','virus','retro','spore','prion','phage']),EDS={cristal:1,irradie:2,instable:3,doree:4};
const still=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
function data(n){if(cache[n])return cache[n];const m=MESHES[n],i=b64(m[2],Uint16Array);return cache[n]={p:b64(m[0],Int16Array),n:b64(m[1],Int8Array),i,meta:m[3]||{o:i.length}}}
// cadre sur le corps, sans que les appendices sortent d'une vignette 6:5 qui tourne
function fit(n){if(FIT[n])return FIT[n];const{p,meta}=data(n);let h=0,v=0;for(let i=0;i<p.length;i+=4){const q=Math.hypot(p[i],p[i+2]);h=Math.max(h,q);v=Math.max(v,Math.abs(p[i+1])*.95+q*.3)}h*=1.3/32767;v*=1.3/32767;return FIT[n]=Math.min(1/(meta.r||h),1.05/v,1.3/h)}
// 12 nombres : corps (famille 1 éclaircie), principale, accent, clair
const cols=(a,b)=>{const x=hex(a),y=hex(b||'#ffe58a');return[...x.map(v=>v+(1-v)*.38),...x,...y,...hex('#fff6e6')]};
class Gfx{
 constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false});if(!g){const e=Error('WebGL2 indisponible');e.code='webgl2';throw e}this.reset()}
 // après une perte de contexte : tout ce qui vivait sur la carte graphique est recréé à la demande
 reset(){const g=this.g;this.m=prog(g,VS,FS);this.bufs={};this.pl=null;this.sk=null;g.enable(g.DEPTH_TEST);if(this.monde)this.prepare()}
 // ciel et planète : lancés ensemble, dessinés seulement quand ils sont prêts
 prepare(){this.monde=true;bruit(this.g);this.planetInit();this.skyInit()}
 pret(){return!!this.pl&&!!this.sk&&!this.g.isContextLost()&&[this.pl.f,this.pl.c0,this.pl.c1,this.pl.b,this.sk.f0,this.sk.bk].every(o=>o.pret())}
 size(w,h,d){this.w=w;this.h=h;this.d=d;const W=Math.round(w*d),H=Math.round(h*d);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}}
 clear(){const g=this.g;g.viewport(0,0,this.cv.width,this.cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)}
 mesh(n){if(this.bufs[n])return this.bufs[n];const g=this.g,m=data(n),v=g.createVertexArray();g.bindVertexArray(v);const mk=(t,d)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW)};
  mk(g.ARRAY_BUFFER,m.p);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,4,g.SHORT,false,0,0);mk(g.ARRAY_BUFFER,m.n);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,4,g.BYTE,true,4,0);mk(g.ELEMENT_ARRAY_BUFFER,m.i);g.bindVertexArray(null);return this.bufs[n]={v,c:m.i.length,o:m.meta.o}}
 // vue = centre (px) et échelle (px par unité)
 V(o){return[2*o.s*o.cam/this.w,2*o.s*o.cam/this.h,2*o.x/this.w-1,1-2*o.y/this.h]}
 // fx = {t, ed:''|'cristal'|'irradie'|'instable'|'doree', calm}
 draw(n,view,R,T,K,cols,glow=0,fx){const g=this.g,m=this.mesh(n),p=this.m,u=p.u,calm=fx&&fx.calm!==undefined?fx.calm:still.matches,t=calm?0:(fx&&fx.t!==undefined?fx.t:performance.now()/1000)%6283.185,e=EDS[fx&&fx.ed]||0,j=t%3;
  g.useProgram(p.p);g.uniformMatrix3fv(u.R,false,R);g.uniform3fv(u.T,T);g.uniform1f(u.K,K);g.uniform1f(u.cam,view.cam);g.uniform4fv(u.V,this.V(view));g.uniform3fv(u.C,cols);g.uniform1f(u.E,0);g.uniform1f(u.t,t);g.uniform1f(u.cell,(fx&&fx.cell)??(CELL.has(n)?1:0));g.uniform2f(u.ed,e,!calm&&j<.28?1:0);g.uniform1f(u.pas,0);
  g.bindVertexArray(m.v);g.drawElements(g.TRIANGLES,m.o,g.UNSIGNED_SHORT,0);
  // membrane : fond opaque vu de l'intérieur, puis paroi avant translucide
  if(m.c>m.o){const q=m.c-m.o,z=m.o*2;g.enable(g.CULL_FACE);g.cullFace(g.FRONT);g.drawElements(g.TRIANGLES,q,g.UNSIGNED_SHORT,z);g.cullFace(g.BACK);g.uniform1f(u.pas,1);g.enable(g.BLEND);/* là où rien n'est encore dessiné, poser d'abord la couleur sans opacité : pas de liseré noir */g.depthFunc(g.LEQUAL);g.blendFuncSeparate(g.ONE_MINUS_DST_ALPHA,g.DST_ALPHA,g.ZERO,g.ONE);g.drawElements(g.TRIANGLES,q,g.UNSIGNED_SHORT,z);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);g.drawElements(g.TRIANGLES,q,g.UNSIGNED_SHORT,z);g.depthFunc(g.LESS);g.disable(g.BLEND);g.disable(g.CULL_FACE)}
  if(!glow)return;g.enable(g.CULL_FACE);g.cullFace(g.FRONT);g.uniform1f(u.E,3/view.s);g.drawElements(g.TRIANGLES,m.c,g.UNSIGNED_SHORT,0);g.disable(g.CULL_FACE)}
 // microbe avec ses marques de mutation : fx.vis = ['epine', ...], la plus récente en dernier et la plus grosse ; six au plus
 microbe(id,view,R,T,K,cols,fx={}){const f={...fx,cell:1};this.draw(id,view,R,T,K,cols,fx.glow||0,f);const a=data(id).meta.a;if(!a||!fx.vis)return;const v=fx.vis.slice(-6),d=Math.floor(a.length/3);
  v.forEach((k,i)=>{if(!MESHES['m_'+k])return;const s=fx.vis.length-v.length+i;for(let j=0;j<3;j++){const q=a[(s%6%d+j*d)%a.length],y=[q[3],q[4],q[5]],h=Math.abs(y[1])>.9?[1,0,0]:[0,1,0];let x=[y[1]*h[2]-y[2]*h[1],y[2]*h[0]-y[0]*h[2],y[0]*h[1]-y[1]*h[0]];const l=Math.hypot(...x);x=x.map(c=>c/l);
   const z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],w=app(R,q);this.draw('m_'+k,view,mulm(R,[...x,...y,...z]),[T[0]+w[0]*K,T[1]+w[1]*K,T[2]+w[2]*K],K*(id==='phage'?.62:1)*(i===v.length-1?.5:.4)*(1-.16*j),cols,0,k==='dore'?{...f,cell:0,ed:'doree'}:{...f,cell:0})}})}
}
const rot=(yaw,pit,rol=0)=>{const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pit),d=Math.sin(pit),e=Math.cos(rol),f=Math.sin(rol);// Rx(pit)*Ry(yaw)*Rz(rol), colonnes
 const y=[[a,0,b],[d*b,c,-d*a],[-c*b,d,c*a]],m=y.map(r=>[r[0]*e+r[1]*f,-r[0]*f+r[1]*e,r[2]]);return[m[0][0],m[1][0],m[2][0],m[0][1],m[1][1],m[2][1],m[0][2],m[1][2],m[2][2]]};
const app=(R,v)=>[R[0]*v[0]+R[3]*v[1]+R[6]*v[2],R[1]*v[0]+R[4]*v[1]+R[7]*v[2],R[2]*v[0]+R[5]*v[1]+R[8]*v[2]];
const mulm=(A,B)=>[0,3,6].flatMap(i=>app(A,[B[i],B[i+1],B[i+2]]));
const ll=(lat,lon)=>{const a=lat*Math.PI/180,o=lon*Math.PI/180;return[Math.cos(a)*Math.sin(o),Math.sin(a),Math.cos(a)*Math.cos(o)]};
const proj=(view,p)=>{const w=view.cam-p[2],k=view.s*view.cam/w;return[view.x+p[0]*k,view.y-p[1]*k,p[2]]};
const LAND=[ // contours simplifiés lon,lat
 [-168,66,-156,71,-128,70,-110,68,-95,69,-82,68,-80,62,-94,59,-88,56,-80,52,-78,58,-70,62,-62,56,-56,52,-66,49,-61,46,-70,43,-75,38,-81,31,-80,25,-83,29,-90,29,-97,27,-97,21,-94,18,-90,21,-87,21,-88,16,-83,15,-83,10,-79,9,-82,8,-87,12,-95,16,-105,20,-110,27,-115,31,-121,35,-124,41,-124,48,-131,55,-141,60,-152,59,-162,56,-158,60,-166,62],
 [-55,60,-44,60,-22,70,-20,80,-40,83,-60,81,-68,76,-54,70],
 [-78,8,-72,12,-62,11,-52,5,-44,-2,-35,-6,-39,-15,-41,-22,-48,-27,-54,-34,-58,-38,-65,-42,-68,-50,-69,-55,-75,-50,-73,-38,-70,-20,-76,-14,-81,-5,-79,2],
 [-17,15,-16,24,-9,32,-5,36,10,37,11,33,20,31,32,31,35,24,43,12,51,12,47,3,40,-4,40,-15,35,-22,32,-29,26,-34,18,-34,14,-24,12,-15,13,-6,9,1,8,5,-4,5,-9,5],
 [44,-16,49,-13,50,-17,47,-25,44,-23],
 [-9,37,-9,43,-2,44,-4,48,3,51,8,54,8,57,11,56,14,54,21,55,24,59,30,60,22,61,25,65,20,64,17,60,12,56,6,58,5,62,14,68,26,71,41,67,45,68,68,69,75,73,104,77,115,74,140,73,160,70,180,69,178,63,163,60,161,53,156,52,157,60,142,59,136,54,140,48,130,42,129,35,126,35,125,39,121,40,118,38,122,37,120,33,122,30,117,23,109,21,107,17,109,12,105,9,101,13,100,8,104,2,101,3,98,9,97,17,91,22,87,21,80,15,80,10,77,8,73,17,72,21,67,25,57,26,56,27,50,30,48,30,52,24,56,26,60,22,55,17,44,13,39,21,35,28,36,36,28,37,26,40,29,41,41,42,38,47,31,46,28,43,23,40,22,37,19,42,13,46,18,40,16,38,12,42,9,44,3,42,0,39,-2,37],
 [-5,50,1,51,0,54,-3,59,-6,57,-3,54],[-10,52,-6,52,-6,55,-9,55],[-24,64,-18,63,-14,65,-17,66,-23,66],
 [130,31,135,34,140,35,142,40,145,44,141,45,140,40,136,37,131,34],[95,5,104,-3,106,-6,102,-4],[106,-6,115,-8,114,-9,106,-7],[109,1,117,7,119,5,116,-4,110,-3],[119,-5,121,1,125,1,121,-1,123,-5],[131,-1,141,-3,150,-10,143,-9,138,-8],[120,18,122,18,124,12,126,7,122,8],
 [114,-22,122,-18,130,-12,136,-12,136,-16,141,-17,142,-11,146,-19,153,-26,150,-37,144,-39,138,-35,131,-32,124,-33,115,-35],[173,-35,178,-38,174,-42,168,-46,167,-45,172,-41],[80,7,82,7,81,9,80,9]];
function land(lon,lat){for(const p of LAND){let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const yi=p[i+1],yj=p[j+1];if((yi>lat)!==(yj>lat)&&lon<(p[j]-p[i])*(lat-yi)/(yj-yi)+p[i])c=!c}if(c)return true}return false}
window.GFX={lazy,VN,Gfx,fit,cols,rot,app,mulm,ll,proj,hex,LAND};
})();
