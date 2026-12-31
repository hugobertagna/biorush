# Modélise les 6 microbes, les 7 marques de mutation et les 40 objets des cartes (formes imaginaires, pour le jeu).
# Usage : blender -b --factory-startup --python-exit-code 1 -P blender/make_molecules.py -- <racine> [ids séparés par des virgules, sinon tout]
# Avec des ids, seuls ces maillages sont refaits et fusionnés dans build/meshes.js ; la planche n'est refaite qu'au complet.
# Repère : y vers le haut, z vers le joueur, tout tient dans ±1,3.
# Matières : 0 corps, 1 principale, 2 accent, 3 clair, 4 membrane translucide, 5 lumineux, 6 sombre, 7 métal.
import bpy, json, base64, sys, math, os, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
arg=sys.argv[sys.argv.index('--')+1:]; root=os.path.abspath(arg[0]); only=arg[1].split(',') if len(arg)>1 and arg[1] else None
A=lambda *v: np.array(v,float)
unit=lambda v: v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
tau=math.tau; sin,cos,pi=math.sin,math.cos,math.pi

# ---------- champs de distance : P (n,3) -> (n,)
def sph(c,r): c=A(*c); return lambda P: np.linalg.norm(P-c,axis=1)-r
def ell(c,r):
    c=A(*c); r=A(*r)
    def f(P): q=P-c; k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/(r*r),axis=1); return k0*(k0-1)/np.maximum(k1,1e-6)
    return f
def cap(a,b,r,r2=None):
    a,b=A(*a),A(*b); r2=r if r2 is None else r2
    def f(P): d=b-a; h=np.clip(((P-a)@d)/(d@d),0,1); return np.linalg.norm(P-a-h[:,None]*d,axis=1)-(r+(r2-r)*h)
    return f
def box(c,h,rd=.04):
    c=A(*c); h=A(*h)-rd
    def f(P): q=np.abs(P-c)-h; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-rd
    return f
def tor(c,R,r,ax=1):
    c=A(*c)
    def f(P): q=P-c; o=[i for i in range(3) if i!=ax]; return np.hypot(np.hypot(q[:,o[0]],q[:,o[1]])-R,q[:,ax])-r
    return f
def smin(fs,k=.08):
    def f(P):
        v=fs[0](P)
        for g in fs[1:]:
            w=g(P); h=np.clip(.5+.5*(w-v)/k,0,1); v=w*(1-h)+v*h-k*h*(1-h)
        return v
    return f
def sub(a,b,k=.03):
    def f(P): v,w=a(P),-b(P); h=np.clip(.5-.5*(w-v)/k,0,1); return w*(1-h)+v*h+k*h*(1-h)
    return f
def hull(N,D,k=.03):   # polyèdre convexe aux arêtes biseautées
    N=unit(np.array(N,float)); D=np.broadcast_to(np.array(D,float),(len(N),))
    def f(P): v=(P@N.T-D)/k; m=v.max(1); return k*(m+np.log(np.exp(v-m[:,None]).sum(1)))-k*.7
    return f
def half(n,d): n=unit(A(*n)); return lambda P: P@n-d
def rotm(ax,a):
    x,y,z=unit(A(*ax)); c,s=cos(a),sin(a); C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def moved(f,M=None,t=(0,0,0),s=1): M=np.eye(3) if M is None else M; t=A(*t); return lambda P: f(((P-t)@M)/s)*s
def bump(f,fr,am,ph=0): return lambda P: f(P)+am*np.sin(P[:,0]*fr+ph)*np.sin(P[:,1]*fr*1.13+ph*2+1)*np.sin(P[:,2]*fr*.93+ph*3+2)
def fib(n):
    k=np.arange(n)+.5; z=1-2*k/n; q=np.sqrt(1-z*z); a=k*pi*(3-5**.5); return np.stack([q*np.cos(a),z,q*np.sin(a)],1)
G5=(1+5**.5)/2
ICO=unit(np.array([v for a in(-1,1) for b in(-G5,G5) for v in((0,a,b),(a,b,0),(b,0,a))],float))
def icofaces():
    e=min(np.linalg.norm(ICO[0]-ICO[j]) for j in range(1,12))*1.01; N=lambda i,j: np.linalg.norm(ICO[i]-ICO[j])<e
    return [(i,j,k) for i in range(12) for j in range(i+1,12) for k in range(j+1,12) if N(i,j) and N(j,k) and N(i,k)]
IF=icofaces(); IN=np.array([unit(ICO[list(f)].sum(0)) for f in IF])
DOD=ICO  # les 12 normales du dodécaèdre

# ---------- assemblage
class B:
    def __init__(s): s.V=[];s.N=[];s.M=[];s.W=[];s.T=[];s.n=0;s.r=None;s.anc=None;s.win=None;s.core=[]
    def add(s,v,n,t,mat,w=0,core=False):
        v=np.asarray(v,float); n=unit(np.asarray(n,float)); t=np.asarray(t,int).reshape(-1,3)
        fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); ok=np.linalg.norm(fn,axis=1)>1e-10; t=t[ok]; fn=fn[ok]
        flip=(fn*n[t].sum(1)).sum(1)<0; t=t.copy(); t[flip]=t[flip][:,[0,2,1]]
        s.V.append(v);s.N.append(n);s.M.append(np.broadcast_to(np.asarray(mat,int),(len(v),)).copy());s.W.append(np.clip(np.broadcast_to(np.asarray(w,float),(len(v),)),0,15).copy());s.T.append(t+s.n);s.n+=len(v)
        if core: s.core.append((v,t))
        return s
    def sdf(s,f,mat,tris=1200,res=52,lim=1.32,flat=False,mats=None,w=0,box3=None,core=False,k=0):
        v,t=nets(f,res,lim,box3); v,t=decim(v,t,tris); v=proj(f,v,2); n=grad(f,v)
        if flat: v=v[t].reshape(-1,3); q=v.reshape(-1,3,3); n=np.repeat(unit(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])),3,0); g=grad(f,v); sg=np.sign((n*g).reshape(-1,3,3).sum((1,2))); n=n*np.repeat(np.where(sg==0,1,sg),3)[:,None]; t=np.arange(len(v)).reshape(-1,3)
        m=mat if mats is None else np.array([x[1] for x in mats])[np.argmin(np.stack([x[0](v) for x in mats]),0)]
        return s.add(v,n,t,m,w(v) if callable(w) else w,core)
    def ball(s,c,r,mat,sub_=2,sc=(1,1,1),w=0):
        v,t=ICOS[sub_]; sc=A(*sc); return s.add(A(*c)+v*r*sc,v/sc,t,mat,w)
    def tube(s,pts,r,mat,seg=8,w=0,tip=True,flat=1,up=None,mats=None):   # r, w : nombre ou f(0..1) ; flat aplatit la section
        p=np.array(pts,float); m=len(p); u=np.linspace(0,1,m); R=np.array([r(x) for x in u]) if callable(r) else np.full(m,float(r)); Wt=np.array([w(x) for x in u]) if callable(w) else np.full(m,float(w))
        d=unit(np.gradient(p,axis=0)); x=A(*(up or (.13,.95,.27)))
        if abs(unit(x)@d[0])>.95: x=A(.95,.1,.2)
        if tip:  # bouts arrondis
            e=[(0,-1.,.0),(0,-.7,.7)]; f=[(m-1,.7,.7),(m-1,1.,.0)]
            p=np.concatenate([[p[0]+d[0]*R[0]*a[1] for a in e],p,[p[-1]+d[-1]*R[-1]*a[1] for a in f]]); R=np.concatenate([[R[0]*a[2] for a in e],R,[R[-1]*a[2] for a in f]]); Wt=np.concatenate([[Wt[0]]*2,Wt,[Wt[-1]]*2]); d=np.concatenate([[d[0]]*2,d,[d[-1]]*2]); u=np.concatenate([[0]*2,u,[1]*2]); m+=4
        V=[];N=[];X=[]; a=np.arange(seg)/seg*tau
        for i in range(m):
            x=unit(x-d[i]*(x@d[i])); y=np.cross(d[i],x); c,q=np.cos(a)[:,None],np.sin(a)[:,None]
            V.append(p[i]+(x*c+y*q*flat)*max(R[i],1e-4)); N.append(unit(x*c*flat+y*q)+(d[i]*(-2 if i==0 else -.7 if i==1 else .7 if i==m-2 else 2 if i==m-1 else 0) if tip else 0)); X+=[u[i]]*seg
        k=np.arange(seg); T=[]
        for i in range(m-1): a0=i*seg+k; a1=i*seg+(k+1)%seg; T.append(np.stack([a0,a1,a1+seg],1)); T.append(np.stack([a0,a1+seg,a0+seg],1))
        return s.add(np.concatenate(V),np.concatenate(N),np.concatenate(T),mat if mats is None else [mats(x) for x in X],np.repeat(Wt,seg))
    def ribbon(s,pts,up,wd,th,mat,w=0,back=None):   # ruban plat à bords arrondis ; up : (m,3) normale du ruban
        p=np.array(pts,float); m=len(p); u=np.linspace(0,1,m); d=unit(np.gradient(p,axis=0)); up=np.broadcast_to(np.array(up,float),(m,3)); z=unit(up-d*(up*d).sum(1)[:,None]); x=np.cross(d,z)
        Wd=np.array([wd(q) if callable(wd) else wd for q in u]); sec=[(1,0,1,0),(.9,1,.35,1),(0,1.15,0,1),(-.9,1,-.35,1),(-1,0,-1,0),(-.9,-1,-.35,-1),(0,-1.15,0,-1),(.9,-1,.35,-1)]; V=[];N=[]
        for i in range(m):
            for a,b,c,e in sec: V.append(p[i]+x[i]*a*Wd[i]+z[i]*b*th); N.append(x[i]*c+z[i]*e)
        T=[]; k=np.arange(8)
        for i in range(m-1): a0=i*8+k; a1=i*8+(k+1)%8; T.append(np.stack([a0,a1,a1+8],1)); T.append(np.stack([a0,a1+8,a0+8],1))
        s.add(V,N,np.concatenate(T),mat if back is None else np.tile([mat]*4+[back]*4,m),np.repeat([w(q) if callable(w) else w for q in u],8))
        for i,sg in((0,-1),(m-1,1)): s.add(V[i*8:i*8+8],[d[i]*sg]*8,[(0,j,j+1) for j in range(1,7)],mat,w(u[i]) if callable(w) else w)
        return s
    def lathe(s,pr,mat,seg=20,M=None,t=(0,0,0),sc=1,mats=None,fold=None,w=0):   # profil (rayon, y) autour de y
        pr=np.array(pr,float); g=np.gradient(pr,axis=0); nr=np.stack([g[:,1],-g[:,0]],1)*(1 if ((pr[1:,0]+pr[:-1,0])*np.diff(pr[:,1])).sum()>0 else -1); M=np.eye(3) if M is None else M; a=np.arange(seg)/seg*tau; V=[];N=[];mm=[];ww=[]
        for i,(r,y) in enumerate(pr):
            k=r*(1+(fold(a,i/(len(pr)-1)) if fold else 0)); V.append(np.stack([np.cos(a)*k,np.full(seg,y),np.sin(a)*k],1)); N.append(np.stack([np.cos(a)*nr[i,0],np.full(seg,nr[i,1]),np.sin(a)*nr[i,0]],1)); mm+=[mats(i) if mats else mat]*seg; ww+=[w(i/(len(pr)-1)) if callable(w) else w]*seg
        V=np.concatenate(V);N=np.concatenate(N);k=np.arange(seg);T=[]
        for i in range(len(pr)-1): a0=i*seg+k;a1=i*seg+(k+1)%seg;T.append(np.stack([a0,a1,a1+seg],1));T.append(np.stack([a0,a1+seg,a0+seg],1))
        T=np.concatenate(T)
        if fold: fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); q=np.zeros_like(V); [np.add.at(q,T[:,j],fn) for j in range(3)]; q*=np.sign((q*N).sum(1))[:,None]; N=q
        return s.add((V*sc)@M.T+A(*t),N@M.T,T,mm,ww)
    def inst(s,o,M=None,t=(0,0,0),sc=1):
        M=np.eye(3) if M is None else M
        for v,n,m,w,tr,o0 in zip(o.V,o.N,o.M,o.W,o.T,np.cumsum([0]+[len(v) for v in o.V[:-1]])): s.add((v*sc)@M.T+A(*t),n@M.T,tr-o0,m,w)
        return s
def grad(f,P,e=2e-3): return unit(np.stack([f(P+np.eye(3)[i]*e)-f(P-np.eye(3)[i]*e) for i in range(3)],1))
def proj(f,P,n):
    for _ in range(n):
        e=2e-3; v=f(P); g=np.stack([f(P+np.eye(3)[i]*e)-f(P-np.eye(3)[i]*e) for i in range(3)],1)/(2*e); P=P-g*np.clip(v/np.maximum((g*g).sum(1),.05),-.05,.05)[:,None]
    return P
def nets(f,n,lim,box3=None):   # surface nets
    lo,hi=(A(*box3[0]),A(*box3[1])) if box3 else (A(-lim,-lim,-lim),A(lim,lim,lim)); h=(hi-lo).max()/(n-1); N=np.ceil((hi-lo)/h).astype(int)+1
    P=np.stack(np.meshgrid(*[lo[i]+np.arange(N[i])*h for i in range(3)],indexing='ij'),-1).reshape(-1,3); F=np.concatenate([f(q) for q in np.array_split(P,max(1,len(P)//60000))]).reshape(N); C=N-1
    S=np.zeros((*C,3)); K=np.zeros(C); sl=lambda o:tuple(slice(o[i],o[i]+C[i]) for i in range(3)); I=np.stack(np.meshgrid(*[np.arange(c) for c in C],indexing='ij'),-1)
    for ax in range(3):
        o1,o2=[i for i in range(3) if i!=ax]
        for a in(0,1):
            for b in(0,1):
                o=[0,0,0];o[o1]=a;o[o2]=b;q=list(o);q[ax]=1;f0,f1=F[sl(o)],F[sl(q)];x=(f0<0)!=(f1<0);t=np.where(x,f0/np.where(x,f0-f1,1),0);p=np.array(o,float)+0*I;p[...,ax]+=t;S+=p*x[...,None];K+=x
    on=K>0; ids=np.full(C,-1); ids[on]=np.arange(on.sum()); V=lo+(I[on]+S[on]/K[on][:,None])*h; T=[]
    for ax in range(3):
        o1,o2=[i for i in range(3) if i!=ax]; s0=[slice(1,-1)]*3; s0[ax]=slice(0,-1); s1=list(s0); s1[ax]=slice(1,None); x=np.argwhere((F[tuple(s0)]<0)!=(F[tuple(s1)]<0)); x[:,o1]+=1; x[:,o2]+=1
        def at(a,b): q=x.copy(); q[:,o1]-=a; q[:,o2]-=b; return ids[q[:,0],q[:,1],q[:,2]]
        a,b,c,d=at(1,1),at(0,1),at(0,0),at(1,0); T+=[np.stack([a,b,c],1),np.stack([a,c,d],1)]
    return V,np.concatenate(T)
def decim(v,t,n):
    if len(t)<=n: return v,t
    me=bpy.data.meshes.new('t'); me.from_pydata(v.tolist(),[],t.tolist()); me.validate(); o=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(o)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    q=o.modifiers.new('d','DECIMATE'); q.ratio=n/len(t); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v2=np.array([x.co[:] for x in e.vertices]); e.calc_loop_triangles(); t2=np.array([x.vertices[:] for x in e.loop_triangles]); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return v2,t2
def icos(n):
    v=[tuple(x) for x in ICO]; t=[tuple(f) for f in IF]
    for _ in range(n):
        c={}; o=[]
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in c: c[k]=len(v); v.append(tuple(unit(A(*v[a])+A(*v[b]))))
            return c[k]
        for a,b,d in t: x,y,z=mid(a,b),mid(b,d),mid(d,a); o+=[(a,x,z),(b,y,x),(d,z,y),(x,y,z)]
        t=o
    return np.array(v),np.array(t)
ICOS=[icos(i) for i in range(5)]
def frame(d):  # matrice qui envoie y sur d
    d=unit(A(*d)); x=unit(np.cross(d,A(.31,.17,.93))); return np.stack([x,d,np.cross(x,d)],1)
def arc(c,R,a0,a1,n,ax='xy'): i,j={'xy':(0,1),'xz':(0,2),'yz':(1,2)}[ax]; P=np.zeros((n,3))+A(*c); a=np.linspace(a0,a1,n); P[:,i]+=np.cos(a)*R; P[:,j]+=np.sin(a)*R; return P
def spline(K,n):
    K=np.array(K,float); K=np.concatenate([[2*K[0]-K[1]],K,[2*K[-1]-K[-2]]]); o=[]
    for u in np.linspace(0,len(K)-3-1e-6,n): i=int(u); t=u-i; a,b,c,d=K[i:i+4]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
rise=lambda m,k=1: (lambda u: m*u**k)
taper=lambda r,e=.25: (lambda u: r*(1-(1-e)*u))
star4=lambda c,r: (lambda P: (np.abs(P-A(*c))**.62).sum(1)**(1/.62)*.5-r*.5)
O={}
def reg(f): O[f.__name__.strip('_')]=f; return f

# ---------- les six microbes : verre coloré lisse, organes visibles au travers
def round_(f): return lambda P:f(P/np.maximum(np.linalg.norm(P,axis=1),1e-6)[:,None])
def brins(b,C,r,ep,tours,ms,seg=8,fin=False):   # deux brins torsadés autour d'une courbe
    n=len(C); D=np.concatenate([C[-2:-1],C,C[1:2]]) if not fin else np.concatenate([[2*C[0]-C[1]],C,[2*C[-1]-C[-2]]]); d=unit(np.gradient(D,axis=0)[1:-1]); x=np.zeros_like(C); v=unit(np.cross(d[0],A(.2,.4,1)))
    for i in range(n): v=unit(v-d[i]*(v@d[i])); x[i]=v
    y=np.cross(d,x); u=np.linspace(0,1,n)
    for k,m in enumerate(ms): q=u*tau*tours+k*tau/len(ms); b.tube(C+(x*np.cos(q)[:,None]+y*np.sin(q)[:,None])*r,ep,m,seg,tip=fin)
def pelote(n,R,tours,sc=(1,1,1),ph=0):            # courbe fermée enroulée en pelote
    u=np.linspace(0,1,n); a=u*tau; h=np.sin(a*tours[0]+ph)*.86; r=np.sqrt(1-h*h*.9); return np.stack([np.cos(a*tours[1])*r,h,np.sin(a*tours[1])*r],1)*R*(1+.10*np.cos(a*5))[:,None]*A(*sc)
@reg
def bacterie():   # bacille en train de se diviser : taille serrée, deux ADN, trois longs flagelles
    b=B(); cx=.2; bend=lambda x:.16*((x-cx)**2)-.05; L=.56; R0=lambda x:.47-.115*np.exp(-((x-cx)/.13)**2)
    def wall(P): x=P[:,0]; q=np.clip(x-cx,-L,L); return (np.linalg.norm(np.stack([x-cx-q,P[:,1]-bend(x),P[:,2]],1),axis=1)-R0(x))*.93
    b.sdf(wall,4,5200,80,core=True)
    t=np.linspace(0,tau,49); b.tube(np.stack([cx+0*t,bend(cx)+np.cos(t)*.335,np.sin(t)*.335],1),.036,2,9,tip=False)   # anneau de division
    for s in(-1,1):
        C=pelote(150,.235,(3,2),(1.25,1,.9),s)+A(cx+s*.42,bend(cx+s*.42),0); brins(b,C,.042,.027,17,(3,2),7)
        c=A(cx+s*.83,bend(cx+s*.83)+.13*s,.12); b.sdf(tor(c,.085,.03,2),5,260,30,box3=(c-.16,c+.16))                     # plasmides
    G=np.random.default_rng(7)
    for q in fib(46):                                                       # ribosomes contre la paroi
        x=cx+q[0]*.86
        if abs(x-cx)<.1: continue
        r=(R0(x)-.1)*math.sqrt(max(0,1-max(0,abs(x-cx)-L)**2/.14)); c=unit(A(0,q[1],q[2])+1e-6); b.ball((x,bend(x)+c[1]*r,c[2]*r),.032+.012*G.random(),0,1)
    for d in fib(74):                                                       # cils courts, bout rond
        s=A(cx+d[0]*1.02,d[1]*.47,d[2]*.47); s[1]+=bend(s[0]); p=proj(wall,s[None],8)[0]; n=grad(wall,p[None])[0]
        if p[0]<-.62 or abs(p[0]-cx)<.12: continue
        b.tube([p-n*.02,p+n*.06,p+n*.13],lambda u:.019-.004*u,0,6,rise(2.2))
    for k in range(3):                                                      # flagelles en ressort
        q=k*tau/3+.6; s=proj(wall,A(-.74,.07+.19*cos(q),.19*sin(q))[None],8)[0]; n=grad(wall,s[None])[0]; u=np.linspace(0,1,84); K=spline([s,s+n*.16,A(-1.0,.10+.40*cos(q),.34*sin(q)),A(-1.27,.05+.86*cos(q+.25),.5*sin(q+.25))],84)
        am=.085*np.clip(u*3.2-.25,0,1); f=u*tau*2.6+k*2.1; b.lathe([(.001,.07),(.05,.065),(.088,.035),(.09,.005),(.095,-.03)],3,14,frame(n),s); b.tube(K+np.stack([0*u,np.cos(f)*am,np.sin(f)*am],1),lambda x:.038*(1-.45*x),0,9,lambda x:1+6*x)
    b.r=1.02; b.anc=(A(cx,.0,0),A(.8,.42,.42)); return b
@reg
def virus():      # couronne : bulle de verre, génome en pelote, pointes en tulipe à trois pétales
    b=B(); r=.68; S=fib(20); b.sdf(sph((0,0,0),r),4,5200,64,.75,core=True)
    C=pelote(230,.40,(3,2)); brins(b,C,.055,.043,26,(2,3),8)
    o=B(); pt=[]
    for k in range(3):
        a=k*tau/3; c=A(cos(a),0,sin(a)); pt.append(smin([cap(c*.03+A(0,.15,0),c*.095+A(0,.29,0),.034,.052),sph(c*.105+A(0,.315,0),.072)],.05))
    stem=cap((0,-.06,0),(0,.17,0),.05,.036); o.sdf(smin(pt+[stem,ell((0,-.02,0),(.115,.045,.115))],.03),2,1000,72,box3=((-.21,-.1,-.21),(.21,.41,.21)),mats=[(half((0,1,0),.05),1),(half((0,-1,0),-.05),2)],w=lambda v:np.clip(v[:,1]*9,0,4))
    for i,d in enumerate(S): b.inst(o,frame(d)@rotm((0,1,0),i*1.9),d*(r-.004),1.02)
    for d in fib(120):                                                      # perles de l'enveloppe entre les pointes
        if math.acos(min(1,(S@d).max()))<.23: continue
        b.ball(d*(r+.002),.036,0,1)
    b.r=1.0; b.anc=(A(0,0,0),A(1,1,1)); return b
@reg
def retro():      # grande bulle, cône perlé au centre, boutons ronds
    b=B(); R=.84; b.sdf(sph((0,0,0),R),4,6400,72,.98,core=True)
    M=rotm((0,0,1),-.62)@rotm((1,0,0),-.28); off=A(-.02,-.02,.04); rad=lambda y:np.interp(y,[-.5,-.42,-.24,.40,.52,.58],[.0,.2,.33,.145,.075,.0])
    pr=[(max(.001,float(rad(y))-.035),y) for y in np.linspace(-.495,.575,26)]; b.lathe(pr,6,28,M,off)
    y=-.44; row=0
    while y<.55:                                                            # rangées de perles sur le cône
        rr=float(rad(y)); n=max(3,int(tau*rr/.098)); sl=(float(rad(y+.02))-float(rad(y-.02)))/.04
        for k in range(n): a=(k+.5*(row%2))*tau/n; d=unit(A(cos(a),-sl,sin(a))); b.ball(M@A(rr*cos(a),y,rr*sin(a))+off,.057,3 if row in(1,9) else 2,1)
        y+=.088/math.sqrt(1+sl*sl) if abs(sl)<2 else .045; row+=1
    for p in((0,-.51),(0,.58)): b.ball(M@A(0,p[1],0)+off,.07,3,2)
    for i,d in enumerate(fib(34)):                                          # enzymes en suspension
        p=d*(.60+.05*(i%3)); q=M.T@(p-off); 
        if math.hypot(q[0],q[2])<float(rad(np.clip(q[1],-.5,.58)))+.12 and -.62<q[1]<.7: continue
        b.ball(p,.05 if i%3 else .066,[5,0,0][i%3],1 if i%3 else 2)
    for k,d in enumerate(fib(24)):                                          # boutons : pied, chapeau à trois lobes
        X=frame(d)@rotm((0,1,0),k*1.3); p=d*R; b.lathe([(.1,-.03),(.066,.015),(.052,.07),(.06,.13)],0,14,X,p,w=2)
        b.lathe([(.001,.262),(.06,.258),(.108,.235),(.137,.195),(.135,.155),(.1,.125),(.04,.115)],1,24,X,p,fold=lambda a,v:.10*np.cos(a*3),w=3); b.ball(p+d*.255,.045,3,1,w=3)
    b.r=1.0; b.anc=(A(0,0,0),A(1,1,1)); return b
@reg
def spore():      # résille de pollen autour d'une bulle, cœur lumineux
    b=B(); R=.95; C=fib(34); C=C@rotm((1,0,.4),.5).T
    def net(P):
        l=np.linalg.norm(P,axis=1); d=P/np.maximum(l,1e-6)[:,None]; a=np.sort(np.arccos(np.clip(d@C.T,-1,1)),1)[:,:3]; e=(a[:,1]-a[:,0])*.52*R; j=(a[:,2]-a[:,0]); return (np.sqrt((l-R)**2*.8+e*e)-.050-.028*np.exp(-(j/.12)**2))*.8
    b.sdf(net,3,11500,112,1.1,core=True)
    I=[(i,j,k) for i in range(34) for j in range(i+1,34) for k in range(j+1,34)]; I=np.array(I); n=unit(np.cross(C[I[:,1]]-C[I[:,0]],C[I[:,2]]-C[I[:,0]])); n*=np.sign((n*C[I[:,0]]).sum(1))[:,None]; g=(n*C[I[:,0]]).sum(1); ok=(n@C.T).max(1)<g+1e-6
    for d in n[ok]: b.ball(d*(R+.03),.078,2,2)                              # une perle à chaque nœud
    b.sdf(sph((0,0,0),.76),4,3600,56,.9)
    b.sdf(ell((0,0,0),(.27,.36,.27)),5,900,40,.5); u=np.linspace(0,1,190); q=u*tau*6; h=np.cos(u*pi*.9+.16); rr=np.sqrt(1-h*h)
    for s in(0,1): b.tube(np.stack([.42*rr*np.cos(q+s*pi),.52*h,.42*rr*np.sin(q+s*pi)],1),.036,[1,0][s],8)
    b.r=1.02; b.anc=(A(0,0,0),A(1,1,1)); return b
@reg
def prion():      # protéine mal repliée : éventail de quatre flèches vrillées, trois hélices en ruban qui l'enlacent
    b=B(); loop=lambda K,n=26:b.tube(spline(K,n),.052,3,10)
    def hel(K,tr,r=.2,ph=0,m=1,wd=.118):
        n=int(tr*26); X=spline(K,n); d=unit(np.gradient(X,axis=0)); v=unit(np.cross(d[0],A(.1,.3,1))); N=np.zeros_like(X); u=np.linspace(0,1,n); a=ph+u*tau*tr
        for i in range(n): v=unit(v-d[i]*(v@d[i])); N[i]=v*cos(a[i])+np.cross(d[i],v)*sin(a[i])
        P=X+N*r; b.ribbon(P,N,lambda q:wd*min(1,.3+q*9,.3+(1-q)*9),.04,m,0,back=0); return P
    def fl(k):
        s=(k-1.5); M=rotm((0,1,0),-s*.10)@rotm((0,0,1),-s*.13); u=np.linspace(0,1,44); y=(-.60+1.16*u)*(1 if k%2 else -1); tw=-y*.55; X=np.stack([s*.285+0*u,y-.02,.05*np.cos(y*2.6)],1); N=np.stack([np.sin(tw),0*u,np.cos(tw)],1); hd=lambda v:(.092 if v<.68 else .185*(1-(v-.68)/.32)+.008); b.ribbon(X@M.T,N@M.T,hd,.05,2); return X@M.T
    a=[fl(k) for k in range(4)]
    h1=hel([(-1.0,-.72,.22),(-.93,-.1,.10),(-.74,.52,-.02)],4.2,ph=.4); h2=hel([(-.55,1.0,-.18),(.1,.98,-.30),(.72,.84,-.2)],4.2,ph=.2); h3=hel([(.93,.52,.05),(1.0,-.1,.16),(.80,-.78,.22)],4.4,ph=1.2)
    b.core=[(v,t-o) for v,t,o in zip(b.V,b.T,np.cumsum([0]+[len(v) for v in b.V[:-1]]))]
    E=lambda X,i:(X[0],unit(X[0]-X[1])) if i==0 else (X[-1],unit(X[-1]-X[-2]))
    def link(X,i,Y,j,*mid,s=.12): p,d=E(X,i); q,e=E(Y,j); loop([p-d*.03,p+d*s,*[A(*m) for m in mid],q+e*s,q-e*.03])
    link(h1,1,h2,0,(-.76,.88,.02),s=.08); link(h2,1,h3,0,(.98,.80,.0),s=.08); link(h3,1,a[3],0,s=.1); link(a[3],1,a[2],0); link(a[2],1,a[1],0); link(a[1],1,a[0],0)
    p,d=E(a[0],1); loop([p-d*.02,p+d*.1,A(-.30,-.92,.26),A(-.06,-1.0,.34)]); b.ball((-.06,-1.0,.34),.095,5,3)
    p,d=E(h1,0); loop([p-d*.02,p+d*.1,p+A(-.02,-.2,.12),p+A(-.16,-.28,.2)]); b.ball(p+A(-.16,-.28,.2),.095,5,3)
    b.r=1.02; b.anc=(A(0,-.02,0),A(1,1,.6)); return b
@reg
def phage():      # capside en cristal, gaine annelée, six longues pattes fines
    b=B(); c=A(0,.56,0); st=A(1,1.22,1); r=.44; M=rotm((0,0,1),math.atan2(1,G5)); M=rotm((0,1,0),.35)@M; Ic=ICO@M.T; e=r/(IN[0]@ICO[IF[0][0]]); V=Ic*e*st+c; ed=set(); n=4
    for g in IF:
        T=V[list(g)]; m0=T.mean(0); T=m0+(T-m0)*.985; nf=unit(np.cross(T[1]-T[0],T[2]-T[0])); nf=nf*np.sign(nf@(m0-c)); I={}; vv=[]; tt=[]
        for i in range(n+1):
            for j in range(n+1-i): I[i,j]=len(vv); w=A(i,j,n-i-j)/n; vv.append(T[0]*w[0]+T[1]*w[1]+T[2]*w[2])
        for i in range(n):
            for j in range(n-i):
                tt.append((I[i,j],I[i+1,j],I[i,j+1]))
                if i+j<n-1: tt.append((I[i+1,j],I[i+1,j+1],I[i,j+1]))
        vv=np.array(vv); b.add(vv,[nf]*len(vv)+(vv-m0)*.35,tt,4,0,True)
        for x in((g[0],g[1]),(g[1],g[2]),(g[0],g[2])): ed.add(tuple(sorted(x)))
    for i,j in ed: b.tube([V[i],(V[i]+V[j])/2,V[j]],.027,3,8)
    for v in V: b.ball(v,.058,2,2)
    u=np.linspace(0,1,300); q=u*tau*10; h=np.cos(u*pi*.96+.06); rr=.30*np.sqrt(np.maximum(0,1-np.abs(h)**3)); b.tube(np.stack([rr*np.cos(q),h*.40,rr*np.sin(q)],1)+c,.034,2,8); b.ball(c,.215,5,3,(1,1.55,1))
    b.lathe([(.001,-.005),(.11,-.005),(.15,-.03),(.27,-.045),(.30,-.07),(.27,-.095),(.15,-.11),(.001,-.115)],3,26)
    for k in range(6): a=k*tau/6; x,z=cos(a),sin(a); b.tube(spline([(x*.27,-.07,z*.27),(x*.42,.0,z*.42),(x*.50,.13,z*.50)],9),lambda u:.026*(1-.4*u),3,7,rise(5))   # barbes du col
    for k in range(9): y=-.15-k*.066; b.lathe([(.10,y+.033),(.165,y+.024),(.192,y),(.165,y-.024),(.10,y-.033)],1 if k%2 else 0,22)
    hx=unit(np.array([(cos(k*tau/6+pi/6),0,sin(k*tau/6+pi/6)) for k in range(6)]+[(0,1,0),(0,-1,0)])); b.sdf(moved(hull(hx,[.31]*6+[.06]*2,.02),t=(0,-.78,0)),2,560,50,box3=((-.44,-.93,-.44),(.44,-.63,.44)))
    for k in range(6):
        a=k*tau/6+.18; x,z=cos(a),sin(a); K=lambda r,y:A(x*r,y,z*r); b.tube(spline([K(.25,-.78),K(.52,-.50),K(.83,-.13)],14),lambda u:.05-.006*u,1,10,rise(.6)); b.ball(K(.84,-.115),.078,3,2,w=1); b.tube(spline([K(.85,-.13),K(1.0,-.58),K(1.07,-1.10)],14),lambda u:.045-.018*u,1,10,1); b.ball(K(1.075,-1.13),.075,2,2,(1.4,.55,1.4),w=1)
        a+=tau/12; x,z=cos(a),sin(a); b.tube([K(.18,-.82),K(.2,-.95),K(.19,-1.05)],taper(.04,.2),3,7)
    b.r=1.1; b.anc=(c,A(1,1.2,1)); return b

# ---------- marques de mutation : posées sur le corps, base en y=0
@reg
def m_epine():
    b=B()
    for k,(x,z,h) in enumerate([(0,0,1),(.24,.08,.66),(-.18,.2,.55),(-.08,-.24,.6)]): b.tube(spline([(x,-.12,z),(x*1.3,h*.45,z*1.3),(x*2+.18*h,h,z*1.6)],8),lambda u,h=h:.17*h**.6*(1-u)**.8+.006,2,8,mats=lambda u:2 if u<.55 else 3)
    b.sdf(ell((0,-.04,0),(.42,.13,.42)),1,120,24,.6); return b
@reg
def m_cils():
    b=B(); b.sdf(ell((0,-.03,0),(.4,.12,.4)),1,120,24,.6)
    for k in range(8): q=k*2.4; r=.1*math.sqrt(k)*1.2; x,z=r*cos(q),r*sin(q); b.tube(spline([(x,0,z),(x*1.5,.34,z*1.5),(x*2.2+.08,.68-.02*k,z*2.2)],6),taper(.062,.6),3,7,rise(10)); b.ball((x*2.2+.08,.7-.02*k,z*2.2),.07,2,1,w=10)
    return b
@reg
def m_goutte():
    b=B()
    for x,z,r,m in((0,0,.36,4),(.42,.12,.2,2),(-.3,.32,.17,2),(-.1,-.42,.14,4)): b.ball((x,r*.7,z),r,m,2 if r>.3 else 1)
    b.ball((0,.24,0),.17,5,1); return b
@reg
def m_voile():
    b=B(); nu,nv=66,6
    a=np.linspace(-1.1,1.1,nu); V=[];
    for j in range(nv): v=j/(nv-1); r=.12+v*.74*(1+.06*np.cos(a*11)); V.append(np.stack([np.sin(a)*r,np.cos(a)*r-.08,.1*v*np.sin(a*8)],1))
    V=np.concatenate(V); ix=np.arange(nu*nv).reshape(nv,nu); q=[ix[:-1,:-1],ix[1:,:-1],ix[1:,1:],ix[:-1,1:]]; T=np.concatenate([np.stack([q[0],q[1],q[2]],-1).reshape(-1,3),np.stack([q[0],q[2],q[3]],-1).reshape(-1,3)]); fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); N=np.zeros_like(V); [np.add.at(N,T[:,j],fn) for j in range(3)]; w=np.repeat(np.linspace(0,7,nv),nu); b.add(V,N,T,1,w); b.add(V-unit(N)*.02,-N,T,1,w); b.tube(V.reshape(nv,nu,3)[-1],.03,3,6,7); return b
@reg
def m_bulbe():
    b=B(); b.sdf(smin([cap((0,-.1,0),(0,.3,0),.17,.1),sph((0,.62,0),.36)],.14),4,260,34,1.1)
    for s in(0,1): u=np.linspace(0,1,12); q=u*8+s*pi; b.tube(np.stack([.15*np.cos(q),.36+u*.5,.15*np.sin(q)],1),.04,[5,2][s],5)
    return b
@reg
def m_cristal():
    b=B()
    for x,z,h,r,m in((0,0,1.,.17,3),(.24,.1,.7,.13,2),(-.2,.16,.6,.12,3),(-.06,-.25,.72,.12,2),(.18,-.2,.42,.1,3)):
        d=unit(A(x*1.1,1,z*1.1)); M=frame(d); n=6; v=[A(0,0,0)]; pts=[[M@A(r*k2*cos(k*tau/n),y,r*k2*sin(k*tau/n))+A(x,-.1,z) for k in range(n)] for y,k2 in((0,.75),(h*.75,1))]; top=M@A(r*.2,h+.1,0)+A(x,-.1,z); F=[]
        for k in range(n): a,c=pts[0][k],pts[0][(k+1)%n]; e,g=pts[1][k],pts[1][(k+1)%n]; F+=[(a,c,g),(a,g,e),(e,g,top)]
        F=np.array(F); N=np.cross(F[:,1]-F[:,0],F[:,2]-F[:,0]); cc=M@A(0,h*.5,0)+A(x,-.1,z); N*=np.sign((N*(F.mean(1)-cc)).sum(1))[:,None]; b.add(F.reshape(-1,3),np.repeat(N,3,0),np.arange(len(F)*3).reshape(-1,3),m)
    return b
@reg
def m_dore():
    b=B()
    for x,z,y,r in((0,0,.12,.34),(.4,.15,.05,.2),(-.32,.26,.04,.18),(-.12,-.4,.05,.2)): b.sdf(moved(hull(DOD,1,.05),rotm((1,.4,x),1+z),(x,y,z),r),7,90,22,.85)
    return b

# ---------- les 40 objets des cartes
@reg
def capx():
    b=B(); M=rotm((0,0,1),-.25)@rotm((1,0,0),.25); f=cap((0,-.22,0),(0,.62,0),.3); b.sdf(moved(f,M),0,700,44,mats=[(half(M@A(0,-1,0),-.46),2),(half(M@A(0,1,0),.46),3)]); b.tube(arc((0,.46,0),.305,0,tau,28,'xz')@M.T,.025,5,5,tip=False)
    sh=lambda P:np.abs(cap((0,-.38,0),(0,.38,0),.56)(P))-.05
    for s in(-1,1): h=sub(sh,lambda P,s=s:-(P[:,0]*s-.02),.03); Q=rotm((0,0,1),-s*.55); pv=A(0,-.86,0); b.sdf(moved(h,M@Q,M@(pv-Q@pv+A(s*.03,.1,0))),1,1000,64)
    b.r=1.05; return b
@reg
def protea():
    b=B()
    for s in(-1,1):
        M=rotm((0,0,1),s*.42); j=smin([sub(ell((0,0,0),(.98,.66,.5)),lambda P:P[:,1]-.02,.05)],.05); j=sub(j,ell((.5,.0,0),(.42,.26,.7)),.06); g=bump((lambda P,j=j,s=s:j(P*A(1,s,1))),8,.03); b.sdf(moved(g,M,(0,s*.1,0)),1 if s>0 else 0,1100,52,core=False)
        for k in range(4): p=M@A(.32+k*.17,s*(.22-.09*(k-1.4)**2*.9+.02),0)+A(0,s*.1,0); b.tube([p+M@A(0,s*.06,0),p,p-M@A(0,s*.15,0)],lambda u:.075*(1-u)+.005,3,7)
    b.ball((-.62,0,0),.27,2,2); b.ball((-.62,0,.24),.1,3,2)
    for k,(x,y) in enumerate([(.56,.02),(.82,-.05),(1.07,.04)]): b.ball((x,y,0),.12-.012*k,5 if k==0 else 2,2)
    b.r=1.05; return b
@reg
def lipide():
    b=B(); W=lambda x,z:.13*np.sin(x*3.2+z*1.5)
    for i in range(6):
        for j in range(3):
            x=(i-2.5)*.37+(j%2)*.09; z=(j-1)*.4; y=W(x,z)
            for s,m in((1,1),(-1,2)):
                b.ball((x,y+s*.55,z),.18,m,1)
                for q in(-.065,.065): b.tube(spline([(x+q,y+s*.42,z),(x+q*1.7,y+s*.24,z+q*.5),(x+q*.7,y+s*.05,z)],4),.036,0,5,tip=False)
    b.r=1.1; return b
@reg
def toxo():
    b=B(); f=smin([sph((0,-.24,0),.62),cap((0,.05,0),(.1,.9,0),.36,.03)],.25); b.sdf(f,1,1100,50)
    for d in fib(26):
        if d[1]>.82: continue
        p=proj(f,(A(0,-.24,0)+d*.62)[None],5)[0]; n=grad(f,p[None])[0]; b.tube([p-n*.04,p+n*.12,p+n*.29],lambda u:.085*(1-u)+.004,2,7,mats=lambda u:2 if u<.6 else 3)
    b.ball((.14,-.1,.5),.16,5,2,(1,1,.6)); b.ball((-.22,-.36,.5),.1,5,2,(1,1,.6)); b.r=1.0; return b
@reg
def flag():
    b=B(); M=rotm((0,0,1),.62); T=A(-.44,-.34,0)
    pr=[(.001,-.42),(.3,-.42),(.36,-.38),(.36,-.3),(.3,-.26),(.16,-.24),(.16,-.12),(.42,-.1),(.48,-.05),(.48,.04),(.42,.09),(.16,.11),(.16,.2),(.28,.22),(.31,.27),(.28,.33),(.1,.36),(.001,.36)]; b.lathe(pr,1,24,M,T,1.35,mats=lambda i:0 if i<6 else 1 if i<12 else 3)
    for k in range(10): a=k*tau/10; b.ball(M@A(.62*cos(a),-.01,.62*sin(a))+T,.1,2,1)
    u=np.linspace(0,1,64); am=.32*np.minimum(1,u*4)*(1-.3*u); b.tube(np.stack([am*np.cos(u*tau*2.3),.4+u*1.1,am*np.sin(u*tau*2.3)],1)@M.T+T,lambda x:.115*(1-.6*x),2,9,lambda x:9*x); b.r=1.1; return b
@reg
def aero():
    b=B(); C=[(0,.05,0,.43),(.46,-.03,.08,.33),(-.46,-.05,.03,.34),(.2,.37,-.05,.29),(-.2,.36,.1,.27),(.05,-.16,.32,.28)]; f=smin([sph(c[:3],c[3]) for c in C],.12); b.sdf(bump(f,9,.02),0,1300,52)
    R=np.random.default_rng(9)
    for x,y,z,r in[(-.62,-.62,.1,.13),(-.2,-.7,.2,.17),(.28,-.62,.05,.13),(.68,-.6,.1,.16),(.02,-1.02,.05,.11),(.48,-.98,0,.09),(-.44,-1.02,.0,.1),(.92,.42,.1,.12),(-.9,.45,0,.14),(-.6,.78,.1,.09),(.62,.82,0,.1),(.05,.95,.05,.13)]: b.sdf(smin([sph((x,y,z),r),cap((x,y,z),(x,y+r*1.9,z),r*.5,.01)],.08),1 if r>.12 else 2,130,26,box3=((x-.3,y-.25,z-.25),(x+.3,y+.4,z+.25)))
    b.r=1.0; return b
@reg
def perox():
    b=B(); M=rotm((1,0,0),1.15); f=lambda P:np.hypot(np.hypot(P[:,0],P[:,2])-.68,P[:,1])-.2*(1+.16*np.cos(np.arctan2(P[:,2],P[:,0])*6)); b.sdf(moved(f,M),1,1300,56)
    for k in range(6): a=k*tau/6+.52; b.ball(M@A(.68*cos(a),.0,.68*sin(a)),.24,0,2,(1,1,1))
    for x,y,z,r in[(1.02,.62,.1,.3),(-.98,.68,.1,.24),(-1.0,-.6,.1,.3),(.86,-.78,.1,.22),(0,0,.1,.42)]: b.sdf(star4((x,y,z),r),5,220,36,box3=((x-r,y-r,z-r),(x+r,y+r,z+r)))
    b.r=1.05; return b
@reg
def citr():
    b=B(); hd=lambda P:-P[:,1]-.42; rad=lambda P:np.hypot(P[:,0],P[:,1]+.42); sl=lambda r0,r1,h:(lambda P:np.maximum(np.maximum(np.maximum(rad(P)-r1,r0-rad(P)),np.abs(P[:,2])-h),hd(P)))
    rnd=lambda f,k=.03:(lambda P:f(P)-k); b.sdf(rnd(sl(.98,1.08,.24)),1,700,56); b.sdf(rnd(sl(.0,.95,.19)),3,500,48)
    for k in range(5):
        a=(k+.5)*pi/5; n1=A(-sin(a-pi/10),cos(a-pi/10),0); n2=A(sin(a+pi/10),-cos(a+pi/10),0); o=A(0,-.42,0)+A(cos(a),sin(a),0)*.13; f=lambda P,o=o,n1=n1,n2=n2:np.maximum(np.maximum(-(P-o)@n1,-(P-o)@n2),np.maximum(rad(P)-.86,np.abs(P[:,2])-.25))
        b.sdf(bump(rnd(f,.025),17,.02,k),2 if k%2 else 1,330,56)
    b.ball((.55,-.72,.1),.12,5,2,(1,1.2,1)); b.ball((-.2,-.8,.1),.085,5,2,(1,1.2,1)); b.r=1.0; return b
@reg
def comm():
    b=B(); f=bump(ell((0,-.28,0),(.92,.72,.8)),5,.05); b.sdf(f,4,1000,46); b.ball((-.15,-.4,.1),.33,1,3); b.ball((-.05,-.32,.32),.12,5,2)
    for x,y,z in[(.45,-.5,.3),(.55,-.15,-.1),(-.6,-.1,.2),(.2,-.75,.2),(-.55,-.6,.1),(.3,-.05,.35)]: b.ball((x,y,z),.09,2,1)
    g=bump(ell((.2,.66,.1),(.42,.36,.4)),8,.03); b.sdf(g,2,700,46); 
    for x in(.07,.36): b.ball((x,.72,.46),.075,3,2); b.ball((x+.01,.72,.525),.04,6,1)
    for k in range(5): a=k*tau/5; b.tube(spline([(.2+.26*cos(a),.42,.1+.26*sin(a)),(.2+.42*cos(a),.36,.1+.42*sin(a)),(.2+.5*cos(a),.26,.1+.5*sin(a))],6),.06,2,7)
    b.r=1.02; return b
def helix(b,L,r,turn,rt,ms,M,rung=None,seg=8,n=48,mr=3):
    u=np.linspace(-.5,.5,n)
    for s in(0,1): q=u*tau*turn+s*pi; b.tube(np.stack([r*np.cos(q),u*L,r*np.sin(q)],1)@M.T,rt,ms[s],seg)
    for k,y in enumerate(rung or []):
        q=y*tau*turn; p=A(r*cos(q),y*L,r*sin(q)); o=A(-r*cos(q),y*L,-r*sin(q)); yield k,M@p,M@o
@reg
def muta():
    b=B(); M=rotm((0,0,1),-.5); R=[-.42,-.28,-.14,.02,.16,.3,.43]
    for k,p,o in helix(b,2.05,.5,1.15,.105,(1,2),M,R):
        if k==3:
            c=(p+o)/2; j=A(.05,.1,.05); b.tube([p,p+(c-p)*.62+j],.07,3,7); b.tube([o,o+(c-o)*.55-j],.07,3,7); b.sdf(star4(c+A(.02,.02,.1),.42),5,240,38,box3=(c-.45,c+.55))
        else: m=(p+o)/2; b.tube([p,m],.07,3,7); b.tube([m,o],.07,0,7)
    b.r=1.1; return b
@reg
def adhe():
    b=B(); M=rotm((1,0,.35),-.8); pr=[(.001,.62),(.16,.6),(.22,.5),(.2,.36),(.26,.24),(.48,.1),(.68,-.1),(.8,-.32),(.86,-.4),(.84,-.48),(.76,-.46),(.62,-.24),(.4,-.06),(.001,.0)]; b.lathe(pr,1,26,M,mats=lambda i:1 if i<8 else 0 if i<11 else 2)
    for k in range(6): a=k*tau/6; L=lambda r,y:M@A(r*cos(a),y,r*sin(a)); b.tube(spline([L(.6,-.06),L(.92,-.02),L(1.1,-.28),L(1.05,-.56),L(.9,-.6)],10),lambda u:.085*(1-u)+.012,2,7,rise(2))
    for k in range(9): a=k*tau/9; b.ball(M@A(.55*cos(a),-.2,.55*sin(a)),.07,3,1)
    b.r=1.1; return b
@reg
def plume():
    b=B(); b.sdf(smin([ell((0,-.92,0),(.15,.29,.15)),cap((0,-.7,0),(0,-.5,0),.05,.03)],.08),1,360,40); b.tube([(0,-.7,0),(.03,-.3,0),(0,.1,0)],.032,0,7); b.ball((0,.1,0),.1,2,2)
    for k in range(26):
        a=k*2.4; e=.15+1.15*((k+.5)/26)**.7; d=A(sin(e)*cos(a),cos(e),sin(e)*sin(a)); t=A(0,.1,0)+d*1.0; x=unit(np.cross(d,A(.2,.3,.9))); y=np.cross(d,x); b.tube(spline([(0,.1,0),A(0,.1,0)+d*.55+A(0,.03,0),t],6),.018,3,5,rise(5))
        for q in range(4): z=q*tau/4; b.tube([t-d*.05,t+(x*cos(z)+y*sin(z))*.15+d*.1],lambda u:.016*(1-.5*u),0 if k%2 else 3,4,5,tip=False)
        b.ball(t,.035,2,1,w=5)
    b.r=1.05; return b
@reg
def ferr():
    b=B(); M=rotm((1,.5,0),.35); n=5
    def f(P):
        a=np.arctan2(P[:,0],P[:,1]); s=tau/n; q=np.abs((a+s/2)%s-s/2); r=np.hypot(P[:,0],P[:,1]); x,y=r*np.sin(q),r*np.cos(q); e=.62; return np.maximum(x*cos(e)*.98+y*sin(e)*.62+np.abs(P[:,2])*.75-.46,np.abs(P[:,2])-.24)
    b.sdf(moved(bump(f,11,.022),M),7,1700,72); b.lathe([(.001,.33),(.16,.33),(.21,.29),(.22,.2)],2,6,M@rotm((1,0,0),pi/2))
    for k in range(5): a=k*tau/5; b.ball(M@A(.5*sin(a),.5*cos(a),.2),.075,3,2)
    R=np.random.default_rng(3)
    for k in range(16): a=R.uniform(0,tau); r=R.uniform(.25,.55); b.ball(M@A(r*sin(a),r*cos(a),.21*(1-r*.45)),R.uniform(.04,.08),2,1,(1,1,.6))
    b.r=1.02; return b
@reg
def voile():
    # membrane en cloche, ourlée de perles, autour d'un petit noyau lumineux
    b=B(); nu,nv=96,20; a=np.arange(nu+1)/nu*tau; V=[]
    for j in range(nv): v=j/(nv-1); r=.98*math.sin(min(1,.04+v*1.15)*pi/2)*(1+.12*v); V.append(np.stack([np.sin(a)*r*(1+.13*v**2*np.cos(a*9)),.86-1.5*v**1.7+.09*v**3*np.sin(a*9),np.cos(a)*r*(1+.13*v**2*np.cos(a*9))],1))
    S=np.array(V); hem=S[-1]; V=np.concatenate(V); ix=np.arange((nu+1)*nv).reshape(nv,nu+1); q=[ix[:-1,:-1],ix[1:,:-1],ix[1:,1:],ix[:-1,1:]]; T=np.concatenate([np.stack([q[0],q[1],q[2]],-1).reshape(-1,3),np.stack([q[0],q[2],q[3]],-1).reshape(-1,3)]); fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); N=np.zeros_like(V); [np.add.at(N,T[:,j],fn) for j in range(3)]; N[::nu+1]+=N[nu::nu+1]; N[nu::nu+1]=N[::nu+1]
    b.add(V,N,T,4,np.repeat(np.linspace(0,6,nv),nu+1)); b.tube(hem,.035,1,6,5,tip=False)
    for k in range(9): b.ball(hem[round((k+.5)*nu/9)],.075,2,2)
    b.sdf(bump(sph((0,.02,0),.36),13,.03),1,700,46); b.ball((-.1,.12,.3),.12,5,2)
    b.r=1.05; return b
@reg
def halo():
    b=B(); M=rotm((1,.6,.2),.8); cu=sub(box((0,0,0),(.6,.6,.6),.05),box((.62,.62,.62),(.32,.32,.32),.02),.03); cu=sub(cu,box((-.62,.62,.62),(.2,.2,.2),.02),.02); b.sdf(moved(cu,M),0,2000,84)
    b.sdf(moved(box((.7,-.55,.55),(.24,.24,.24),.05),M),2,400,84); b.sdf(moved(box((-.72,-.6,.3),(.2,.2,.2),.05),M),1,400,84)
    for x,y,z,r in[(.72,.72,.2,.26),(-.78,.7,.3,.19),(-.95,-.1,.3,.13),(.98,.1,.3,.14),(.3,1.02,.1,.13),(-.3,-1.0,.2,.15),(-.35,.98,.2,.1)]: b.ball((x,y,z),r,4,2 if r>.15 else 1)
    b.r=1.05; return b
@reg
def spic():
    b=B(); b.sdf(bump(sph((0,0,0),.5),11,.035),1,700,46)
    for k,d in enumerate(fib(30)): l=1.18 if k%2 else .92; b.tube([d*.44,d*.62,d*l],lambda u:.105*(1-u)**1.25+.006,2,7,rise(2),mats=lambda u:0 if u<.3 else 2 if u<.7 else 3)
    b.r=1.02; return b
@reg
def hemo():
    b=B(); M=rotm((1,.3,0),.95)
    def f(P): r=np.hypot(P[:,0],P[:,2]); h=.11+.2*np.exp(-((r-.6)/.27)**2); return np.maximum((np.abs(P[:,1])-h)*.75,(np.sqrt((r/1)**2+(P[:,1]*1.6)**2)-.92))-.02
    hole=lambda P:(np.hypot(P[:,0]-.05,P[:,2]-.05)-(.27+.06*np.sin(np.arctan2(P[:,2]-.05,P[:,0]-.05)*7)))*.8; b.sdf(moved(sub(f,hole,.05),M),1,1500,60)
    b.tube([M@A(.05,1.1,.05),M@A(.05,.2,.05),M@A(.05,-.95,.05)],lambda u:.12*(1-u)+.01,3,8)
    for k in range(9): a=k*2.1; r=.2+.05*(k%3); y=-.35-.09*k; b.ball(M@A(.05+r*cos(a),y,.05+r*sin(a)),.1-.006*k,2,1)
    b.r=1.0; return b
@reg
def nebu():
    b=B(); M=rotm((1,0,.25),.95); fs=[]
    for s in(0,1):
        for k in range(13): u=k/12; a=s*pi+u*4.3; r=.2+.85*u; fs.append((sph(M@A(r*cos(a),.03*sin(k*2),r*sin(a)),.215*(1-.62*u)),s,k))
    for s in(0,1): b.sdf(bump(smin([f for f,q,_ in fs if q==s],.12),12,.02,s),[1,0][s],1000,64)
    b.ball((0,0,0),.27,5,2,(1,.85,1))
    for k in range(14): a=k*2.4; r=.5+.045*k; b.ball(M@A(r*cos(a),.12*sin(k*3),r*sin(a)),.035+.02*(k%3),2,1)
    b.r=1.02; return b
@reg
def abys():
    b=B(); pr=[(.001,.98),(.25,.95),(.48,.84),(.66,.65),(.76,.42),(.78,.24),(.72,.14)]; b.lathe(pr,4,32,fold=lambda a,v:.045*np.cos(a*8)*min(1,v*2)); b.ball((0,.52,0),.2,5,2,(1.3,.8,1.3))
    for k in range(4): a=k*tau/4+.4; b.ball((.25*cos(a),.62,.25*sin(a)),.12,2,2)
    for k in range(16): a=k*tau/16; b.ball((.775*cos(a),.22,.775*sin(a)),.055,3,1)
    for k in range(8): a=k*tau/8+.2; u=np.linspace(0,1,14); r=.66-.15*u+.09*np.sin(u*8+k); l=1.25+.12*sin(k*3); b.tube(np.stack([r*np.cos(a+u*.4),.2-u*l,r*np.sin(a+u*.4)],1),taper(.03,.4),1,5,lambda x:13*x)
    for k in range(4): a=k*tau/4; u=np.linspace(0,1,18); q=u*7+k; b.ribbon(np.stack([.16*cos(a)+.08*np.sin(q),.4-u*1.35,.16*sin(a)+.08*np.cos(q)],1),np.stack([np.cos(q*.7+a),0*u,np.sin(q*.7+a)],1),lambda x:.11*(1-.75*x),.018,2,lambda x:8*x)
    b.r=1.08; return b
@reg
def ombr():
    b=B(); o=sph((0,0,0),1.0); c=sph((.50,.24,.42),.80); b.sdf(bump(sub(o,c,.04),7,.02),1,2400,72,mats=[(lambda P:np.abs(o(P))-.035,1),(lambda P:np.abs(c(P)),6)])
    b.ball((.40,.19,.34),.33,5,3)
    b.tube(arc((.4,.19,.34),.5,0,tau,34,'xz'),.022,2,6,tip=False); b.ball((.75,.19,-.02),.075,3,1); b.r=1.0; return b
@reg
def pyro():
    b=B()
    def tw(f,k): return lambda P:f(np.stack([P[:,0]*np.cos(P[:,1]*k)-P[:,2]*np.sin(P[:,1]*k),P[:,1],P[:,0]*np.sin(P[:,1]*k)+P[:,2]*np.cos(P[:,1]*k)],1))*.75
    F=lambda x,z,h,r,y=-.5:smin([sph((x,y,z),r),cap((x,y+.1,z),(x*1.1,h,z*1.1),r*.82,.015)],.12)
    g=tw(smin([F(.32,0,.75,.36),F(-.2,.3,1.15,.38),F(-.2,-.3,.55,.36)],.1),1.6); d=lambda P:np.linalg.norm((P-A(.05,-.55,.35))*A(1,.72,.8),axis=1); b.sdf(g,1,2600,68,mats=[(lambda P:d(P)-.36,5),(lambda P:np.abs(d(P)-.47)-.03,2),(lambda P:.56-d(P),1)])
    for x,y,r in[(.75,.45,.09),(-.72,.55,.07),(.5,1.0,.06),(-.45,1.05,.05)]: b.sdf(smin([sph((x,y,.1),r),cap((x,y,.1),(x,y+r*2.3,.1),r*.6,.005)],.05),2,90,24,box3=((x-.2,y-.2,-.1),(x+.2,y+.3,.3)))
    b.r=1.08; return b
@reg
def vitr():
    b=B(); N=[(1,.25,.1),(-1,.35,.15),(.2,.15,1),(-.25,.2,-1),(.75,.5,.8),(-.7,.3,.8),(.6,.15,-.9),(-.05,1,.25),(.75,1,-.1),(0,-1,0)]; D=[.36,.4,.36,.38,.5,.46,.44,.98,.98,.6]; b.sdf(moved(hull(N,D,.008),rotm((0,0,1),-.1)),4,240,64,flat=True); b.sdf(smin([ell((0,-.78,0),(.88,.13,.68)),cap((.45,-.25,.2),(.55,-.75,.22),.06,.12),cap((-.42,-.1,.1),(-.55,-.8,.15),.045,.13),cap((.05,-.4,.42),(.05,-.8,.5),.05,.11)],.1),1,900,60)
    b.tube([(-.1,.72,.05),(.08,.35,.0),(-.1,.1,.05),(.12,-.2,0),(0,-.6,.05)],lambda u:.035*(1-.4*u),5,6); b.tube([(.08,.35,0),(.24,.18,.1)],.022,5,5); b.tube([(-.1,.1,.05),(-.26,-.12,.08)],.022,5,5)
    for x,y,z,r in[(.85,-.72,.35,.12),(-.92,-.78,.2,.1),(.55,-1.0,.5,.08)]: b.ball((x,y,z),r,2,2,(1,.8,1))
    for x,y,z in[(.75,.6,.1),(-.7,.75,0),(.6,1.0,0)]: b.sdf(moved(hull(DOD,1,.05),rotm((1,x,y),x*4),(x,y,z),.11),3,60,24,box3=((x-.2,y-.2,z-.2),(x+.2,y+.2,z+.2)),flat=True)
    b.r=1.05; return b
@reg
def mutu():
    b=B()
    for s,m,e in((1,1,3),(-1,2,3)):
        f=lambda P,s=s:smin([sph((0,.42,0),.5),cap((.3,.2,0),(.72,-.22,0),.38,.26),cap((.72,-.22,0),(.5,-.74,0),.26,.1)],.2)(P*A(s,s,1)); b.sdf(bump(f,7,.02),m,1200,56); b.ball((0,s*.42,.4),.17,e,2,(1,1,.75)); b.ball((s*.02,s*.42,.51),.085,6,2)
    b.r=1.02; return b
@reg
def chao():
    b=B(); M=rotm((1,.8,.1),.85)
    def f(P): a=P[:,1]*.5; q=np.stack([P[:,0]*np.cos(a)-P[:,2]*np.sin(a),P[:,1],P[:,0]*np.sin(a)+P[:,2]*np.cos(a)],1); return box((0,0,0),(.68,.68,.68),.17)(q)*.85
    f=bump(f,5.5,.075); b.sdf(moved(f,M),1,1400,52); X=[(0,1,[(0,0)]),(0,-1,[(-1,-1),(1,1),(-1,1),(1,-1),(-1,0),(1,0)]),(1,1,[(-1,-1),(1,1)]),(1,-1,[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)]),(2,1,[(-1,-1),(0,0),(1,1)]),(2,-1,[(-1,-1),(1,1),(-1,1),(1,-1)])]
    for ax,s,pp in X:
        for u,v in pp: q=[0,0,0]; q[ax]=s*.75; q[(ax+1)%3]=u*.34; q[(ax+2)%3]=v*.34; p=proj(f,A(*q)[None],8)[0]; b.ball(M@p,.24 if len(pp)==1 else .13,[2,5,3][ax] if len(pp)!=1 else 5,2)
    b.r=1.08; return b
@reg
def tele():
    b=B(); M=rotm((0,0,1),1.05); u=np.linspace(-.5,.5,46)
    for s in range(3): q=u*tau*2+s*tau/3; b.tube(np.stack([.22*np.cos(q),u*1.55,.22*np.sin(q)],1)@M.T,.15,[1,2,0][s],8,tip=False)
    for s in(-1,1):
        b.lathe([(.001,.3),(.2,.27),(.33,.16),(.36,0),(.3,-.14),(.2,-.18)],5,16,M@rotm((0,0,1),0 if s>0 else pi),M@A(0,s*.83,0)); b.lathe([(.3,-.05),(.41,-.02),(.43,.04),(.41,.1),(.3,.13)],3,18,M@rotm((0,0,1),0 if s>0 else pi),M@A(0,s*.72,0))
    b.r=1.08; return b
@reg
def noma():
    b=B(); f=sph((0,0,0),.56); cont=lambda P:np.sin(P[:,0]*6+1)*np.sin(P[:,1]*5+.6)+.7*np.sin(P[:,2]*7+P[:,0]*3)-.35; g=lambda P:f(P)-.05/(1+np.exp(-cont(P)*14)); b.sdf(g,1,2000,64,mats=[(lambda P:-cont(P),2),(lambda P:cont(P),1)])
    M=rotm((1,0,.5),.42); b.tube(arc((0,0,0),.98,0,tau,60,'xz')@M.T,.022,3,6,tip=False)
    for k in range(6): a=k*tau/6; p=M@A(.98*cos(a),0,.98*sin(a)); b.ball(p,.155,[0,2][k%2],2); b.ball(p*1.05+A(0,.07,.09),.05,5,1)
    b.r=1.08; return b
@reg
def fauc():
    b=B()
    def f(P): d=np.maximum(np.hypot(P[:,0],P[:,1])-.98,.92-np.hypot(P[:,0]+.36,P[:,1]+.27)); return np.maximum(d*.9+np.abs(P[:,2])*1.0-.1,np.abs(P[:,2])-.11)
    b.sdf(f,7,1900,90,mats=[(lambda P:.115-(.92-np.hypot(P[:,0]+.36,P[:,1]+.27))*-1,3),(lambda P:P[:,0]*0,7)])
    for k in range(6): a=1.0-k*.36; b.ball((.84*cos(a),.84*sin(a),.1),.05,5,1)
    b.tube(spline([(-.62,.70,0),(-.70,.3,0),(-.55,-.25,0),(-.42,-.8,0)],16),lambda u:.115-.022*sin(u*22),0,9); b.ball((-.63,.72,0),.16,2,2); b.ball((-.4,-.86,0),.15,2,2)
    b.r=1.0; return b
@reg
def dorm():
    b=B(); f=smin([ell((0,-.72,0),(1.05,.36,.8)),sph((.62,-.6,.1),.26),sph((-.7,-.62,.15),.28)],.2); eg=ell((0,.05,0),(.56,.76,.56)); eg=moved(eg,rotm((0,0,1),.2)); b.sdf(bump(sub(f,moved(eg,None,(0,0,0),1.06),.05),8,.045),0,1000,56); b.sdf(eg,1,700,44)
    for k,d in enumerate(fib(26)):
        if d[1]<-.2: continue
        p=proj(eg,(d*.7)[None],6)[0]; n=grad(eg,p[None])[0]; b.lathe([(.001,.03),(.05,.024),(.085+.03*(k%3),-.004)],2,9,frame(n),p)
    for k,(x,z) in enumerate([(.75,.35),(-.82,.3),(-.55,.6),(.4,.68)]): b.tube(spline([(x,-.5,z),(x*1.08,-.25,z),(x*1.25,-.08,z)],6),taper(.05,.4),2,6,rise(6)); b.ball((x*1.25,-.06,z),.07,5,1,w=6)
    b.r=1.05; return b
@reg
def mimo():
    b=B()
    for s,m,a in((1,1,3),(-1,2,3)):
        f=lambda P,s=s:smin([sph((.52,-.3,0),.33),cap((.5,-.2,0),(.62,.5,0),.2,.13),sph((.66,.62,0),.21),cap((.6,.1,0),(1.02,.22,.1),.12,.07),cap((.5,-.4,0),(.88,-.92,0),.15,.1),cap((.45,-.4,0),(.32,-.95,.05),.13,.1)],.14)(P*A(s,1,1)); b.sdf(f,m,1000,56); b.ball((s*.66,.66,.17),.08,a,1); b.ball((s*.52,-.28,.27),.13,5,1)
    pr=[(-.03,-1.1),(.03,-1.1)]; b.sdf(box((0,0,0),(.03,1.12,.55),.028),4,200,72); [b.tube([(0,y,-.55),(0,y,0),(0,y,.55)],.045,3,6) for y in(-1.12,1.12)]; [b.tube([(0,-1.12,z),(0,0,z),(0,1.12,z)],.045,3,6) for z in(-.55,.55)]
    b.r=1.1; return b
@reg
def soli():
    b=B(); b.sdf(bump(sph((0,0,0),.93),3.2,.05),4,1300,46)
    for k,d in enumerate(fib(30)): p=d*.93; b.ball(p,.05+.035*(k%3==0),[1,2,1][k%3],1)
    b.tube(arc((0,0,0),.62,.5,1.9,16,'xy')+A(0,0,.55),.02,3,5); b.ball((.92,.85,.1),.13,4,2); b.ball((-1.0,-.72,.1),.1,4,1); b.r=1.0; return b
@reg
def aura():
    b=B(); R=np.random.default_rng(21); D=unit(fib(22)+R.normal(0,.16,(22,3))); f=hull(D,R.uniform(.68,.86,22)*A(1),.008); g=lambda P:f(P*A(.86,1.08,1)); b.sdf(g,7,420,58,flat=True)
    for x,y,z,r in[(.98,-.62,.2,.22),(-.95,-.7,.15,.26),(-.98,.62,0,.15)]: b.sdf(moved(f,rotm((1,x,y),2),(x,y,z),r*1.2),7,90,34,flat=True,box3=((x-.35,y-.35,z-.35),(x+.35,y+.35,z+.35)))
    for x,y,z,r in[(.72,.72,.45,.34),(-.52,.38,.72,.22),(.35,-.5,.75,.2)]: b.sdf(star4((x,y,z),r),5,200,34,box3=((x-r,y-r,z-r),(x+r,y+r,z+r)))
    b.r=1.0; return b
@reg
def synap():
    b=B()
    for k,m in enumerate((1,2,0)):
        c=A((k-1)*.68,(k-1)*.42,0); M=rotm((0,0,1),.553)@rotm((1,0,0),(.6,2.17,.6)[k]); f=lambda P:np.hypot(np.hypot(P[:,0]-np.clip(P[:,0],-.2,.2),P[:,1])-.32,P[:,2])-.125; b.sdf(moved(bump(f,10,.014),M,c),m,1000,72)
    for k in(-.5,.5): b.ball((k*.68,k*.42,0),.12,5,2)
    b.r=1.1; return b
def gear(R,r,n,h,d):
    def f(P): a=np.arctan2(P[:,2],P[:,0]); q=np.hypot(P[:,0],P[:,2]); e=R+d*np.tanh(2.2*np.cos(a*n)); return smax2((q-e)*.8,np.abs(P[:,1])-h,.07)
    return sub(f,lambda P:np.hypot(P[:,0],P[:,2])-r,.05)
def smax2(a,b,k): h=np.clip(.5-.5*(b-a)/k,0,1); return b*(1-h)+a*h+k*h*(1-h)
@reg
def catal():
    b=B(); M=rotm((1,.15,0),1.15); b.sdf(moved(bump(gear(.72,.36,8,.2,.12),7,.02),M,(-.18,.12,0)),1,1500,64); b.ball(A(-.18,.12,0),.3,5,3,(1,1,.9)); b.sdf(moved(bump(gear(.33,.13,6,.16,.075),9,.012),M,(.74,-.62,.05)),2,800,64); b.ball((.74,-.62,.05),.13,3,2)
    for k in range(8): a=k*tau/8; b.ball(M@A(.54*cos(a+.39),.19,.54*sin(a+.39))+A(-.18,.12,0),.06,3,1)
    for k in range(3): a=2.2+k*.5; b.sdf(star4((-.18+1.12*cos(a),.12+1.0*sin(a),0),.15),5,90,24,box3=((-.38+1.12*cos(a),-.08+1.0*sin(a),-.2),(.02+1.12*cos(a),.32+1.0*sin(a),.2)))
    b.r=1.08; return b
@reg
def hydre():
    b=B(); X=[-.92,-.55,-.18,.2,.62]; T=[-1.08,-.86,-.58,-.26,0]
    for k,(x,a) in enumerate(zip(X,T)): M=rotm((0,0,1),-a*-1); f=moved(box((0,.62,0),(.115,.62,.34),.07),M,(x,-.62,0)); b.sdf(f,[1,0,1,0,2][k],300,64); [b.ball(M@A(.12,.62+q,0)+A(x,-.62,0),.075,3 if k<4 else 5,1) for q in(-.3,.3)]; b.ball(M@A(0,1.25,0)+A(x,-.62,0),.12,2 if k<4 else 5,2)
    b.sdf(bump(box((-.05,-.74,0),(1.12,.09,.46),.07),8,.02),6,300,60); b.r=1.12; return b
@reg
def leviat():
    b=B(); K=[(-.95,-.75,.25),(-.6,-1.0,.45),(.1,-.95,.55),(.75,-.7,.3),(.85,-.3,-.25),(.3,-.1,-.5),(-.4,-.12,-.35),(-.68,.1,.1),(-.35,.35,.4),(.2,.42,.35),(.42,.68,.1),(.2,.95,.1),(-.12,.93,.3)]; P=spline(K,80); r=lambda u:.03+.2*min(1,u*2.2)*(1-.28*max(0,u-.6)/.4); b.tube(P,r,1,12,lambda u:5*(1-u)**2)
    d=unit(np.gradient(P,axis=0)); up=A(0,1,0)
    for i in range(6,72,3): z=unit(up-d[i]*(up@d[i])); R=r(i/79); b.tube([P[i]+z*R*.8,P[i]+z*(R+.06)-d[i]*.03,P[i]+z*(R+.17)-d[i]*.1],lambda u:.06*(1-u)+.004,2,5)
    h=A(-.2,.9,.38); f=smin([ell(h,(.24,.19,.24)),ell(h+A(-.13,-.05,.17),(.16,.11,.18))],.1); b.sdf(f,1,500,60); [b.ball(h+A(*o),.062,3,2) for o in((-.17,.13,.14),(.1,.13,.2))]; [b.ball(h+A(*o),.034,6,1) for o in((-.195,.15,.185),(.095,.15,.25))]
    for s in(-1,1): b.tube(spline([h+A(.06+s*.1,.12,-.08),h+A(.12+s*.16,.27,-.16),h+A(.22+s*.2,.32,-.3)],6),taper(.05,.15),2,6)
    b.ribbon([P[4],P[0]+A(-.05,.06,0),P[0]+A(-.18,.24,-.02)],(0,0,1),lambda u:.05+.16*math.sin(min(1,u)*2.4),.022,2,6); b.r=1.05; return b
@reg
def icare():
    b=B(); b.lathe([(.001,.12),(.2,.11),(.3,.06),(.33,0),(.3,-.06),(.2,-.11),(.001,-.12)],5,22,rotm((1,0,0),pi/2),(0,.1,.05)); b.tube(arc((0,.1,.05),.38,0,tau,30,'xy'),.045,2,7,tip=False)
    for k in range(8): a=k*tau/8+.39; b.tube([A(.44*cos(a),.1+.44*sin(a),.05),A(.58*cos(a),.1+.58*sin(a),.05)],lambda u:.045*(1-u)+.004,2,6)
    for s in(-1,1):
        for row,(n,L,m) in enumerate(((7,.86,1),(6,.55,3))):
            for k in range(n): v=k/(n-1); a=1.02-v*1.75; o=A(s*(.3+.2*(1-v)),.12+.2*(1-v),-.06+row*.09); e=o+A(s*cos(a),sin(a),-.1)*L*(1-.32*v); mid=(o+e)/2+A(0,.09,0); b.ribbon(spline([o,mid,e],8),(0,0,1),lambda u:.045+.085*math.sin(min(1,u*1.05)*pi*.93),.022,m if row or k%2 else 0,lambda u:5*u)
    b.r=1.08; return b
@reg
def fant():
    b=B(); pr=[(.001,1.02),(.24,.97),(.44,.82),(.55,.6),(.58,.3),(.56,.0),(.6,-.3),(.68,-.6),(.76,-.88)]; b.lathe(pr,4,40,fold=lambda a,v:.14*np.cos(a*6+v*2)*max(0,v-.35)*1.5,w=lambda u:9*max(0,u-.4))
    b.tube(np.concatenate([[[.76*(1+.1365*cos(a*6+2))*cos(a),-.88,.76*(1+.1365*cos(a*6+2))*sin(a)] for a in np.linspace(0,tau,61)]]),.03,3,5,5.4,tip=False)
    for s in(-1,1): b.ball((s*.2,.5,.46),.11,6,2,(.85,1.35,.5)); b.ball((s*.2+.03,.56,.51),.035,5,1)
    b.ball((0,.2,.5),.07,6,2,(1,1.3,.5)); b.sdf(bump(ell((0,.1,0),(.24,.34,.2)),9,.04),5,360,36)
    for s in(-1,1): b.sdf(smin([cap((s*.5,.12,.12),(s*.86,.26,.3),.13,.08)],.05),0,220,48,w=lambda v:3)
    for k in range(5): a=k*1.3; b.ball((.95*cos(a)*.9,-.2+.28*k-.3,.4*sin(a)),.045,2,1)
    b.r=1.05; return b
@reg
def ouro():
    b=B()
    for s,m in((0,1),(1,2)):
        M=rotm((0,0,1),s*pi)@rotm((0,1,0),.32); a=np.linspace(.1,2.62,30); P=np.stack([.76*np.cos(a),.76*np.sin(a),.16*np.cos(a*1.0)],1)@M.T; b.tube(P,lambda u:.09+.055*min(1,u*2),m,10); d=unit(P[-1]-P[-2]); b.lathe([(.001,.5),(.03,.46),(.17,.18),(.3,-.06),(.29,-.12),(.12,-.1),(.001,-.1)],m,14,frame(d),P[-1]+d*.03)
        for k in range(5,24,4): q=unit(P[k])*0+P[k]; b.tube(np.array([q+unit(np.cross(unit(P[k+1]-P[k-1]),A(0,0,1)))*(.155)*cos(z)+A(0,0,1)*.155*sin(z) for z in np.linspace(0,tau,13)]),.02,3,5,tip=False)
    b.sdf(star4((0,0,0),.4),5,220,36,.5); b.r=1.05; return b
@reg
def singu():
    b=B(); b.ball((0,0,0),.46,6,3); M=rotm((1,0,.35),.38)
    for k,(r0,r1,h,m) in enumerate([(.56,.66,.03,5),(.69,.84,.045,2),(.88,1.02,.035,1),(1.07,1.13,.02,0)]): b.lathe([(r0,0),(r0+.02,h),((r0+r1)/2,h*1.15),(r1-.02,h),(r1,0),(r1-.02,-h),((r0+r1)/2,-h*1.15),(r0+.02,-h),(r0,0)],m,40,M)
    b.tube(arc((0,0,0),.52,0,tau,40,'xy'),.022,5,6,tip=False)
    for k in range(9): a=k*2.4; r=.78+.04*k; b.ball(M@A(r*cos(a),.07,r*sin(a)),.05,3,1)
    b.r=1.08; return b
@reg
def zero():
    b=B(); f=smin([ell((0,.25,-.02),(.74,.72,.78)),box((0,-.38,.2),(.42,.36,.36),.12),ell((.42,-.08,.35),(.26,.2,.26)),ell((-.42,-.08,.35),(.26,.2,.26))],.12)
    for o in[ell((.3,.08,.72),(.23,.24,.4)),ell((-.3,.08,.72),(.23,.24,.4)),moved(hull([(0,-1,0),(1,.6,0),(-1,.6,0),(0,0,1),(0,0,-1)],[.1,.09,.09,.4,.4],.01),None,(0,-.24,.72))]: f=sub(f,o,.03)
    b.sdf(f,3,620,60,flat=True) 
    for k in range(5): b.sdf(box(((k-2)*.155,-.72,.44-.03*abs(k-2)),(.062,.13,.07),.03),3,70,60)
    for s in(-1,1): b.ball((s*.3,.07,.48),.125,5,2)
    b.sdf(moved(hull(DOD,1,.05),None,(0,.62,.68),.15),2,110,60,flat=True); b.sdf(box((0,-.98,.22),(.36,.1,.26),.05),1,120,60,flat=True); b.r=1.03; return b
@reg
def base():   # demi-barreau d'ADN, non recentré : x de 1 à 0,12
    b=B(); b.ball((1,0,0),.18,3,2); b.sdf(smin([cap((1,0,0),(.13,0,0),.07),ell((.6,0,0),(.24,.15,.1)),ell((.27,0,0),(.13,.12,.09))],.06),1,260,64,box3=((0,-.3,-.3),(1.2,.3,.3))); b.ball((.6,.09,.07),.045,3,1); return b

# ---------- occlusion, ancrages, export
e64=lambda x: base64.b64encode(x.tobytes()).decode()
def finish(name,b):
    V=np.concatenate(b.V);N=np.concatenate(b.N);M=np.concatenate(b.M);W=np.concatenate(b.W);T=np.concatenate(b.T); mx=np.linalg.norm(V,axis=1).max(); k=min(1,1.28/np.abs(V).max()); V=V*k
    tm=M[T].max(1)==4; tm=(M[T]==4).all(1); To,Tm=T[~tm],T[tm]; ao=np.ones(len(V)); small=name.startswith('m_')
    tree=BVHTree.FromPolygons(V.tolist(),To.tolist()); D=fib(44); far=.55
    for i in range(len(V)):
        if M[i]==4: continue
        n=N[i]; p=Vector(V[i]+n*.012); s=0;c=0
        for d in D:
            z=d@n
            if z<.12: continue
            h=tree.ray_cast(p,Vector(d),far); c+=z; s+=z*(1 if h[0] is None else (h[3]/far)**.7)
        ao[i]=s/max(c,1e-6)
    used=np.unique(T); re=np.full(len(V),-1); re[used]=np.arange(len(used)); V,N,M,W,ao=V[used],N[used],M[used],W[used],ao[used]; To,Tm=re[To],re[Tm]
    assert len(V)<65536 and np.isfinite(V).all() and np.isfinite(N).all(),name
    pos=np.concatenate([np.round(V/1.3*32767),(M+8*np.round(W))[:,None]],1).astype('<i2'); nor=np.concatenate([np.round(N*127),np.round(ao*127)[:,None]],1).astype('i1'); idx=np.concatenate([To,Tm]).astype('<u2')
    me={'o':int(len(To)*3),'r':round(float((b.r or np.linalg.norm(V,axis=1).max())*k),3)}
    if b.anc:   # points d'accroche des marques : rayon lancé vers le centre du corps
        c,sc=b.anc; b.core=b.core or [(v,t-o) for v,t,o in zip(b.V,b.T,np.cumsum([0]+[len(v) for v in b.V[:-1]]))]; vv=np.concatenate([x[0] for x in b.core])*k; off=np.cumsum([0]+[len(x[0]) for x in b.core[:-1]]); tr=BVHTree.FromPolygons(vv.tolist(),np.concatenate([x[1]+o for x,o in zip(b.core,off)]).tolist()); L=[]
        for d in fib(34):
            o=c*k+d*sc*2.4; h=tr.ray_cast(Vector(o),Vector(unit(c*k-o)))
            if b.win and d@b.win[0]>b.win[1]: continue
            if name=='phage' and d[1]<-.45: continue
            if h[0]: n=np.array(h[1]); n=n*(1 if n@d>0 else -1); L.append([round(float(x),3) for x in(*h[0],*unit(n*.6+d*.4))])
        # ordre : chaque point le plus loin des précédents, en commençant devant en haut
        P=np.array(L); o=[int(np.argmax(P[:,:3]@A(-.4,.55,.75)))]
        while len(o)<min(18,len(P)): o.append(int(np.argmax(np.min(np.linalg.norm(P[:,None,:3]-P[None,o,:3],axis=2),1))))
        me['a']=[L[i] for i in o]
    return [e64(pos),e64(nor),e64(idx),me],(V,np.concatenate([To,Tm]),M)
path=root+'/build/meshes.js'; out={}
if only and os.path.exists(path): out=json.loads(open(path).read()[len('window.MESHES='):])
bpy.ops.wm.read_factory_settings(use_empty=True)
COL=[(.42,.26,.2),(.62,.03,.09),(.9,.45,.04),(.8,.74,.6),(.7,.08,.16),(1,.75,.2),(.03,.02,.03),(.7,.35,.12)]; mats=[]
for i,c in enumerate(COL):
    m=bpy.data.materials.new('M%d'%i); m.use_nodes=True; p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=.25; p.inputs['Metallic'].default_value=i==7
    if i==4: p.inputs['Alpha'].default_value=.32
    if i==5: p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=1.6
    mats.append(m)
def nettoie(f):   # le dépôt est public : effacer les chemins personnels que Blender écrit dans le fichier
    import re
    try: import zstandard as z; lit=lambda d:z.ZstdDecompressor().stream_reader(d,read_across_frames=True).read(); ecrit=lambda d:z.ZstdCompressor(level=9).compress(d)
    except ImportError: from compression import zstd as z; lit=z.decompress; ecrit=lambda d:z.compress(d,9)
    d=re.sub(rb'[A-Za-z]:[\\\\/]Users[\\\\/][^\x00]*',lambda m:b'\0'*len(m[0]),lit(open(f,'rb').read())); open(f,'wb').write(ecrit(d))
tot=0; objs=[]
for name,f in O.items():
    if only and name not in only: continue
    t0=time.time(); b=f(); out[name],(V,T,M)=finish(name,b); tot+=len(T); print('%-9s %6d tri %6d som  %.1fs  max %.2f'%(name,len(T),len(V),time.time()-t0,np.abs(V).max()),flush=True)
    me=bpy.data.meshes.new(name); me.from_pydata(V.tolist(),[],T.tolist()); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index',np.sort(M[T],1)[:,1].astype('i4')); me.polygons.foreach_set('use_smooth',[name!='zero']*len(T)); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); objs.append(o)
out={k:out[k] for k in O if k in out}
open(path,'w').write('window.MESHES='+json.dumps(out,separators=(',',':'))); print('OK',len(out),'maillages,',tot,'triangles,',round(os.path.getsize(path)/1e6,2),'Mo')
if not only:   # planche de contrôle
    sc=bpy.context.scene; n=9
    for i,o in enumerate(objs): o.location=((i%n)*2.6,-(i//n)*2.6,0); o.rotation_euler=(.35,-.45,0)
    cam=bpy.data.objects.new('Cam',bpy.data.cameras.new('Cam')); sc.collection.objects.link(cam); cam.data.type='ORTHO'; cam.data.ortho_scale=n*2.6; cam.location=((n-1)*1.3,-((len(objs)-1)//n)*1.3,20); sc.camera=cam
    for nm,rot,e in[('Cle',(-.6,-.5,0),3.5),('Contre',(.9,.7,0),1.5)]: l=bpy.data.lights.new(nm,'SUN'); l.energy=e; q=bpy.data.objects.new(nm,l); q.rotation_euler=rot; sc.collection.objects.link(q)
    w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); bg.inputs[0].default_value=(.02,.06,.52,1); bg.inputs[1].default_value=1.5
    sc.render.engine='BLENDER_EEVEE'; sc.render.resolution_x=1800; sc.render.resolution_y=round(1800*math.ceil(len(objs)/n)/n); sc.render.filepath=root+'/build/planche.png'; sc.render.use_stamp_filename=False   # pas de chemin personnel dans l'image
    bpy.context.preferences.filepaths.save_version=0; bpy.ops.wm.save_as_mainfile(filepath=root+'/blender/molecules.blend',compress=True); nettoie(root+'/blender/molecules.blend'); bpy.ops.render.render(write_still=True)
