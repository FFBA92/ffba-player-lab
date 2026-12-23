"""Prépare les six joueurs (corps, vêtements, squelette) : écrit corps.bin et corps.json à côté de ce fichier. Voir LISEZMOI.md."""
import json,gzip,os,numpy as np,sys
if len(sys.argv)<2:sys.exit('usage : python3 corps.py DOSSIER/anny/data/mpfb2')
D=sys.argv[1].rstrip('/')+'/'
ICI=os.path.dirname(os.path.abspath(__file__))
V=[];F=[];FG=[];g='';VT=[]
for l in open(D+'3dobjs/base.obj'):
    a=l.split()
    if not a: continue
    if a[0]=='v':V.append([float(t) for t in a[1:4]])
    elif a[0]=='g':g=a[1]
    elif a[0]=='f':F.append([int(t.split('/')[0])-1 for t in a[1:]]);FG.append(g)
V=np.array(V);FG=np.array(FG)
def tgt(n):
    d=np.zeros_like(V)
    for l in gzip.open(D+'targets/'+n+'.target.gz','rt'):
        a=l.split()
        if a and a[0][0]!='#':d[int(a[0])]=[float(t) for t in a[1:4]]
    return d
def cube(n,P):
    fs=[i for f,gg in zip(F,FG) if gg==n for i in f];return P[sorted(set(fs))].mean(0)
def mel(g,age,mus,wei,eth,h,ideal=.5):
    P=V.copy()
    for ag,wa in age.items():
        for m,wm in mus.items():
            for e,we in wei.items():
                P+=wa*wm*we*tgt(f'macrodetails/universal-{g}-{ag}-{m}muscle-{e}weight')
        for et,w in eth.items():P+=wa*w*tgt(f'macrodetails/{et}-{g}-{ag}')
        if ag=='young':
            s='max' if h>0 else 'min'
            P+=wa*abs(h)*tgt(f'macrodetails/height/{g}-young-averagemuscle-averageweight-{s}height')
            P+=wa*ideal*tgt(f'macrodetails/proportions/{g}-young-averagemuscle-averageweight-idealproportions')
    return P
A={'young':.8,'child':.2};M=lambda m:{'max':m,'average':1-m};W=lambda w:{'min':w,'average':1-w}
LK=[mel('male',A,M(.55),W(.3),{'african':1},.25),mel('male',A,M(.45),W(.4),{'caucasian':1},.2),mel('male',A,M(.4),W(.45),{'african':.8,'caucasian':.2},.3),
    mel('female',A,M(.45),W(.4),{'african':.5,'caucasian':.5},.2),mel('male',A,M(.5),W(.35),{'african':.45,'caucasian':.4,'asian':.15},.2),mel('female',A,M(.45),W(.45),{'african':1},.2)]
body=[f for f,g in zip(F,FG) if g=='body'];tights=[f for f,g in zip(F,FG) if g=='helper-tights']
def tri(fs):return np.array([x for f in fs for x in ([(f[0],f[1],f[2])]+([(f[0],f[2],f[3])] if len(f)==4 else []))],np.uint32)
def nb(fs):
    e=set()
    for f in fs:
        for a,b in zip(f,f[1:]+f[:1]):e.add((a,b));e.add((b,a))
    e=np.array(list(e));return e
def lisse(P,e,ids,n,l=.6):
    P=P.copy();c=np.zeros(len(P));np.add.at(c,e[:,0],1);c[c==0]=1
    for _ in range(n):
        s=np.zeros_like(P);np.add.at(s,e[:,0],P[e[:,1]]);s/=c[:,None];P[ids]+=l*(s[ids]-P[ids])
    return P
def nrm(P,T):
    n=np.zeros_like(P);k=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for i in range(3):np.add.at(n,T[:,i],k)
    return n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
c=V # position au repos, qui sert à découper les vêtements
def sel(fs,fn):return [f for f in fs if all(fn(c[i]) for i in f)]
cou={'peau':body,
 'maillot':sel(body,lambda p:-.4<p[1]<6.1 and abs(p[0])<2.15),
 'short':sel(tights,lambda p:-3.7<p[1]<1.8 and abs(p[0])<2.8),
 'chaus':sel(body,lambda p:p[1]<-4.6),
 'basket':sel(tights,lambda p:p[1]<-6.4),
 'cheveux':sel(body,lambda p:p[1]>6.1 and p[2]<1.5),
 'yeux':[f for f,g in zip(F,FG) if g in('helper-l-eye','helper-r-eye')]}
T={k:tri(v) for k,v in cou.items()};TB=tri(body);TT=tri(tights)
rig=json.load(open(D+'rigs/standard/rig.game_engine.json'));wt=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
names=[n for n in rig if n!='Root'];order=[]
def add(n):
    if n in order:return
    p=rig[n]['parent']
    if p!='Root':add(p)
    order.append(n)
for n in names:add(n)
W=np.zeros((len(V),len(order)))
for k,n in enumerate(order):
    for i,w in wt.get(n,[]):W[i,k]=w
eb=nb(body);et=nb(tights)
def W4(W):
    ix=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,ix,1);w/=np.maximum(w.sum(1,keepdims=True),1e-9);return ix,w
bins=b'';meta={'os':order,'parent':[rig[n]['parent'] for n in order],'looks':[],'couches':{}}
def put(a):
    global bins
    a=np.ascontiguousarray(a);o=len(bins);bins+=a.tobytes();bins+=b'\0'*(-len(bins)%4);return [o,a.size]
maps={}
for k,t in T.items():
    u=np.unique(t);r=np.full(len(V),0,np.uint32);r[u]=np.arange(len(u));maps[k]=u
    w=W[u]
    if k in('maillot','short'):  # le tissu suit le corps en douceur
        e=eb if k=='maillot' else et;w=lisse(W,e,u,6)[u]
    if k=='maillot':
        for n in('upperarm_l','upperarm_r','lowerarm_l','lowerarm_r'):w[:,order.index(n)]*=.35
    if k=='yeux':w=np.zeros_like(w);w[:,order.index('head')]=1
    if k=='basket':
        for s in'lr':w[:,order.index('ball_'+s)]*=.5
    ix,ww=W4(w)
    meta['couches'][k]={'tri':put(r[t].astype(np.uint32)),'os':put(ix.astype(np.uint8)),'poids':put(ww.astype(np.float32)),'canon':put(c[u].astype(np.float32)),'n':len(u)}
for P in LK:
    y0=P[sorted({i for f in tights for i in f})][:,1].min()
    L={};nB=nrm(P,TB);nT=nrm(P,TT)
    J={n:[(cube(rig[n]['head']['cube_name'],P)).tolist(),(cube(rig[n]['tail']['cube_name'],P)).tolist()] for n in order}
    L['peau']=P[maps['peau']];L['yeux']=P[maps['yeux']]
    S=lisse(P,eb,maps['maillot'],10);nS=nrm(S,TB);y=c[:,1]
    L['maillot']=(S+nS*(.10+.16*np.clip((3.6-y)/1.2,0,1)*np.clip((y-.95)/.9,0,1))[:,None])[maps['maillot']]
    S=lisse(P,et,maps['short'],8);nS=nrm(S,TT);off=.21+.57*np.clip((.9-y)/3.9,0,1)**.8
    ax=np.where(c[:,0]>0,1,-1);hp=np.array([J['thigh_l'][0],J['thigh_r'][0]]);kn=np.array([J['calf_l'][0],J['calf_r'][0]]);q=(ax<0).astype(int)
    t=np.clip((S[:,1]-hp[q][:,1])/(kn[q][:,1]-hp[q][:,1]),0,1)[:,None];cen=hp[q]+(kn[q]-hp[q])*t;rad=S-cen;rad[:,1]=0;rad/=np.maximum(np.linalg.norm(rad,axis=1),1e-6)[:,None]
    m=np.clip((.3-y)/1.2,0,1)[:,None];dr=nS*(1-m)+rad*m;L['short']=(S+dr*off[:,None])[maps['short']]
    L['chaus']=(P+nB*.09)[maps['chaus']]
    S=lisse(P,et,maps['basket'],3);nS=nrm(S,TT);Q=S+nS*.13;low=P[maps['basket']][:,1].min();
    bas=y<-7.75;d=nS.copy();d[:,1]=0;Q[bas]+=d[bas]*.07;sol=y<-8.0;Q[sol,1]=low-.28
    L['basket']=Q[maps['basket']]
    S=lisse(P,eb,maps['cheveux'],2);L['cheveux']=S[maps['cheveux']]
    meta['looks'].append({'os':[J[n] for n in order],'sol':float(low-.28),'nCheveux':put(nrm(S,TB)[maps['cheveux']].astype(np.float32)),**{k:put(v.astype(np.float32)) for k,v in L.items()}})
open(ICI+'/corps.bin','wb').write(bins);json.dump(meta,open(ICI+'/corps.json','w'));print(len(bins)/1e6,{k:len(v) for k,v in T.items()})
