// Le ciel : Voie lactée, étoiles et astres lointains. Il tourne avec la caméra, qui orbite autour de la planète.
(function(){
const VS=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}`;
const NO=`precision highp float;precision highp sampler3D;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
${GFX.VN}float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
// fond calculé une seule fois : nuages d'étoiles, poussières, nébuleuses
const BAKE=`#version 300 es
${NO}uniform vec3 tint;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/vec2(2048.,1024.);float a=(u.x-.5)*6.2831853,b=(.5-u.y)*3.14159265;vec3 d=vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a)),G=normalize(vec3(.42,.78,.46)),Z=normalize(cross(G,vec3(.2,.1,1.)));
 vec3 w=d+.35*(vec3(vn(d*2.6),vn(d*2.6+9.),vn(d*2.6+17.))-.5);float g=dot(d,G)+.1*(vn(d*3.)-.5),band=exp(-g*g*16.),n=fb(w*4.5),m=fb(w*11.+3.),core=pow(max(0.,dot(d,Z)),5.);
 vec3 c=vec3(.0022,.0034,.0068)+vec3(.003,.006,.013)*n;float gl=pow(n*1.75,2.8);c+=band*(vec3(.060,.078,.125)+core*vec3(.46,.28,.15))*gl*(.20+1.5*m);
 float dust=smoothstep(.44,.66,fb(w*7.+21.))*exp(-g*g*60.);c*=1.-.92*dust;c+=dust*band*vec3(.032,.010,.007);
 // nébuleuses : rouge de l'hydrogène, bleu des étoiles jeunes, rares et profondes
 float e=smoothstep(.55,.80,fb(w*2.4+40.)),e2=smoothstep(.40,.75,m);c+=e*(vec3(.15,.030,.050)*n*n*2.+vec3(.010,.050,.105)*e2)*(.30+band)*(.35+m);
 c*=.62;o=vec4(sqrt(clamp(c*tint,0.,1.)),1.);}`;
// EGG vaut 1 pour la seed secrète : la Lune en gros plan, avec ses cratères et ses malades
const FS=egg=>`#version 300 es
#define EGG ${egg}
${NO}uniform sampler2D N;uniform mat3 R;uniform vec2 c;uniform float foc,time,dim,d1,mi;uniform vec4 b[9];uniform vec3 q[9];uniform int nb;out vec4 o;
vec3 stars(vec3 d,float N,float dens,float br,float gx){vec3 a=abs(d);vec2 q;float fc;if(a.z>=a.x&&a.z>=a.y){q=d.xy/a.z;fc=d.z>0.?1.:2.;}else if(a.x>=a.y){q=d.yz/a.x;fc=d.x>0.?3.:4.;}else{q=d.zx/a.y;fc=d.y>0.?5.:6.;}
 vec2 p=atan(q)*1.2732395*N,i=floor(p);vec3 r=h3(vec3(i+200.,fc*17.+N));if(r.z>dens*gx)return vec3(0.);vec3 r2=h3(vec3(i+90.,fc*31.+N*2.));vec2 s=tan((i+.3+.4*r.xy)*.7853982/N);vec3 S=fc<2.5?vec3(s,fc<1.5?1.:-1.):fc<4.5?vec3(fc<3.5?1.:-1.,s):vec3(s.y,fc<5.5?1.:-1.,s.x);
 float l=length(d-normalize(S))*foc/d1,R=.27*foc/d1/N,mag=pow(r2.x,7.),z=.62+mag*.95,v=exp(-l*l/(z*z))*(.10+.32*r2.x*r2.x+mag*1.9)+mag*.16*exp(-l/(1.1+mag*2.4));v*=smoothstep(R,R*.55,l)*(.88+.12*sin(time*(1.+r.x*2.5)+r.y*40.))*br;
 float t=r2.y;return v*(t<.16?vec3(1.,.62,.38):t<.36?vec3(1.,.84,.62):t<.68?vec3(1.,.97,.93):vec3(.64,.79,1.));}

#if EGG
float crat(vec3 n,float k){vec3 p=n*k,i=floor(p),f=fract(p);float v=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),r=h3(i+g);float s=.16+.3*r.x*r.x,l=length(g+.2+.6*r-f)/s;v+=l<1.?-.5*(1.-l*l)+.35*smoothstep(.72,.95,l):.35*exp(-(l-1.)*5.);}return v;}
#else
float crat(vec3 n,float k){return .5*(vn(n*k*1.6)-.5)-.3*smoothstep(.62,.8,vn(n*k*.9));}
#endif
vec3 dir(float la,float lo){return vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));}
float sea(vec3 n,float lo,float la,float r){return smoothstep(1.15,.8,acos(clamp(dot(n,dir(la*.01745,lo*.01745)),-1.,1.))/(r*.01745));}
vec3 moon(vec3 n,inout float bump){vec3 w=normalize(n+.09*(vec3(vn(n*7.),vn(n*7.+5.),vn(n*7.+9.))-.5));float s=0.;s=max(s,sea(w,-16.,33.,19.));s=max(s,sea(w,17.,28.,12.));s=max(s,sea(w,31.,8.5,15.));s=max(s,sea(w,59.,17.,8.));s=max(s,sea(w,-54.,14.,21.));s=max(s,sea(w,-16.,-20.,12.));s=max(s,sea(w,-39.,-24.,7.));s=max(s,sea(w,51.,-6.,11.));s=max(s,sea(w,35.,-15.,6.));s=max(s,sea(w,-30.,2.,15.)*.8);
 float g=.70+.16*(fb(n*6.)-.5);g=mix(g,.40+.1*(fb(n*9.)-.5),s*.85);bump=crat(n,7.)*(1.-.6*s)+crat(n+3.,15.)*.6*(1.-.5*s);g+=bump*.13;vec3 y=dir(-.75,-.19);float a=acos(clamp(dot(n,y),-1.,1.)),f=atan(dot(n,cross(y,vec3(0,1,0))),n.y+.68);g+=.17*exp(-a*2.2)*smoothstep(.45,.75,vn(vec3(f*7.,1.,2.)));g+=.22*exp(-a*a*600.);return vec3(g)*vec3(1.,.975,.93);}
void main(){vec2 f=gl_FragCoord.xy;vec3 d=normalize(vec3((f-c)/foc,-1.))*R;vec2 u=vec2(atan(d.x,d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.14159265);vec3 C=textureLod(N,u,0.).rgb;C*=C;
 float gx=.55+min(1.6,dot(C,vec3(14.)));C+=stars(d,9.,.55,1.5,1.)+stars(d,27.,.34,.85,gx)+stars(d,74.,.30,.42,gx);
 for(int i=0;i<9;i++){if(i>=nb)break;vec4 k=b[i];vec2 p=(f-k.xy)/k.z;float l2=dot(p,p),px=1./k.z;int t=int(k.w+.5);if(l2>9.)continue;vec3 L=normalize(vec3(-.55,.62,.42));
  float tl=t==4?.05:t==5?.42:t==6?1.5:.3,ca=cos(tl),sa=sin(tl);vec2 r=vec2(ca*p.x-sa*p.y,sa*p.x+ca*p.y);float a=smoothstep(1.+px,1.-px,sqrt(l2));vec3 K=vec3(0.);
  if(t==5||t==10){vec2 e=vec2(r.x,r.y/.32);float m=length(e);bool fr=r.y<0.||l2>1.;float A=smoothstep(1.28,1.32,m)*smoothstep(2.25,2.2,m)*(1.-.85*smoothstep(.05,.02,abs(m-1.86)));A*=.45+.5*vn(vec3(m*17.,1.,1.));vec3 rc=q[i]*vec3(1.02,.95,.84);if(r.x>.1&&r.y>0.&&length(e*vec2(.8,1.)-vec2(.5,.4))<.9)rc*=.4;if(l2>1.||!fr)C=mix(C,rc*rc,A);}
  if(a>0.){float z=sqrt(max(0.,1.-l2));vec3 n=vec3(r,z),v=vec3(p,z);float bp=0.,y=n.y;float ph=time*.03;vec3 s=vec3(cos(ph)*n.x+sin(ph)*n.z,n.y,-sin(ph)*n.x+cos(ph)*n.z);
   if(t==8)K=moon(v,bp);else if(t==1){K=vec3(.55,.5,.46)*(.8+.4*fb(s*4.));bp=crat(s,6.);K+=bp*.1;}
   else if(t==2)K=mix(vec3(.93,.80,.55),vec3(.80,.60,.36),fb(vec3(s.x*1.5,s.y*4.+fb(s*2.)*2.,s.z*1.5)));
   else if(t==3){float g=fb(s*2.7+4.);K=mix(vec3(.80,.40,.22),vec3(.40,.19,.14),smoothstep(.48,.62,g));K=mix(K,vec3(.96,.95,.93),smoothstep(.86,.9,abs(y)+.05*g));}
   else if(t==4||t==5||t==9||t==10){float w=.035*fb(vec3(s.x*3.,y*9.,s.z*3.)),bn=vn(vec3((y+w)*(t==5?8.:11.),3.,float(i))),fi=vn(vec3((y+w)*31.,7.,2.));vec3 hi=q[i],lo=t==4?vec3(.62,.38,.25):q[i]*vec3(.72,.62,.58);K=mix(lo,hi,smoothstep(.25,.7,bn*.75+fi*.25));if(t==4){vec2 e=(vec2(s.x,y)-vec2(.12,-.36))/vec2(.24,.12);if(s.z>0.)K=mix(K,vec3(.76,.29,.17),smoothstep(1.1,.7,length(e)));}}
   else K=q[i]*(.92+.16*vn(vec3(1.,y*7.,2.)));

#if EGG
   if(t==8&&mi>0.){vec3 g=v*7.,id=floor(g);float m1=9.,m2=9.;vec3 ce=v;for(int x=-1;x<2;x++)for(int yy=-1;yy<2;yy++)for(int zz=-1;zz<2;zz++){vec3 h=id+vec3(x,yy,zz),w=h+h3(h);float dd=length(w-g);if(dd<m1){m2=m1;m1=dd;ce=w;}else m2=min(m2,dd);}
    float an=acos(clamp(dot(normalize(ce),dir(.0117,.41)),-1.,1.))/2.1,th=.09+mi*1.05;if(an<th){vec3 re=mix(vec3(.93,.15,.17),vec3(.42,.01,.05),smoothstep(.30,.22,m1));re=mix(vec3(.34,.01,.05),re,smoothstep(.02,.11,m2-m1));re=mix(re,vec3(1.,.55,.14),.75*smoothstep(th-.16,th,an));K=re*(.75+.5*K.g);}}
#endif
   float li=dot(v,L)+bp*.10;K*=K;K*=smoothstep(-.12,.75,li)*1.12+.035;K+=q[i]*q[i]*.22*pow(1.-z,3.)*smoothstep(-.2,.5,li)*(t==8||t==1?0.:1.);
   if((t==5||t==10)&&r.y<0.&&l2<=1.){vec2 e=vec2(r.x,r.y/.32);float m=length(e),A=smoothstep(1.28,1.32,m)*smoothstep(2.25,2.2,m)*(1.-.85*smoothstep(.05,.02,abs(m-1.86)));K=mix(K,q[i]*q[i]*.95,A*.9);}
   C=mix(C,K,a);}
  if(t!=8&&l2>1.)C+=q[i]*q[i]*.10*exp(-(sqrt(l2)-1.)*5.);}
 C=sqrt(clamp(C*dim,0.,1.));C+=(h1(vec3(f,1.))-.5)/255.;o=vec4(C,1.);}`;
const TINT=[[1,1,1],[1.35,.85,.8],[.95,.8,1.4],[.75,1.25,1.1],[1.3,.8,1],[.75,1,1.45]];
// o : {bodies:[{x,y,r,t,c}], foc, time, dim, mi, tint}
const UN=['N','R','c','foc','time','dim','d1','mi','b','q','nb'];
GFX.Gfx.prototype.skyInit=function(){const g=this.g;this.sk={f0:GFX.lazy(g,VS,FS(0),UN),f1:null,bk:GFX.lazy(g,VS,BAKE,['tint']),v:g.createVertexArray(),t:g.createTexture(),k:-1};g.bindTexture(g.TEXTURE_2D,this.sk.t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,2048,1024,0,g.RGBA,g.UNSIGNED_BYTE,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);this.sk.f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.sk.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.sk.t,0);g.bindFramebuffer(g.FRAMEBUFFER,null)};
GFX.Gfx.prototype.sky=function(R,cx,cy,o){const g=this.g,d=this.d;if(!this.pret())return;
 const X=this.sk;let Y=X.f0;if(o.bodies.some(b=>b.egg)){X.f1||(X.f1=GFX.lazy(g,VS,FS(1),UN));if(X.f1.pret())Y=X.f1}g.disable(g.DEPTH_TEST);g.bindVertexArray(X.v);g.activeTexture(g.TEXTURE0);
 if(X.k!==o.tint){X.k=o.tint;g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,X.f);g.viewport(0,0,2048,1024);g.useProgram(X.bk.p);g.uniform3fv(X.bk.u.tint,TINT[o.tint%TINT.length]);g.drawArrays(g.TRIANGLES,0,3);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,this.cv.width,this.cv.height)}
 g.useProgram(Y.p);g.bindTexture(g.TEXTURE_2D,X.t);const u=Y.u,B=o.bodies.slice(0,9),b=new Float32Array(36),q=new Float32Array(27);B.forEach((e,i)=>{b.set([e.x*d,(this.h-e.y)*d,e.r*d,e.t],i*4);q.set(GFX.hex(e.c),i*3)});
 g.uniform1i(u.N,0);g.uniformMatrix3fv(u.R,false,R);g.uniform2f(u.c,cx*d,(this.h-cy)*d);g.uniform1f(u.foc,o.foc*d);g.uniform1f(u.time,o.time);g.uniform1f(u.dim,o.dim);g.uniform1f(u.d1,d);g.uniform1f(u.mi,o.mi||0);g.uniform4fv(u.b,b);g.uniform3fv(u.q,q);g.uniform1i(u.nb,B.length);g.drawArrays(g.TRIANGLES,0,3);g.enable(g.DEPTH_TEST)};
})();
