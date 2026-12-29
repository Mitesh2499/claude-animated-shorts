"""original music + sound effects (all synthesised here) under the narration -> audio/music.wav, audio/music.m4a"""
import sys,json,subprocess
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
R="C:/Projects/claude-animated-shorts/templates/"; sys.path[:0]=[R+"audio",R+"_shared"]
import dsp as d, instruments as I, sfx_gen as G, audio_master as A
D=sys.argv[1]; SR=d.SR; m=json.load(open(D+"/audio/marks.json")); W=json.load(open(D+"/audio/words.json",encoding="utf8"))
v,vs=sf.read(D+"/audio/narration.wav"); v=resample_poly(v,SR//1000,vs//1000); N=len(v); T=N/SR
w=lambda k,s:next(x[0] for x in W if x[3]==k and x[2].lower().startswith(s.lower()))
F=I.m2f; r=d.rng(3); mus=np.zeros((2,N)); fx=np.zeros((2,N))
def P(buf,x,t,g=1,p=0): d.place(buf,d.pan(x,p) if np.ndim(x)==1 else x,t,g)
# ---------- music: sneaking pizzicato walk down the street; each door has its own chord; door three alone is in C major with the tune
B=.3125                                                   # one step
doors=[("intro",0.0,m["mer"]-.05,[45,52,57,60,64]),("mer",m["mer"]-.05,m["ven"]-.1,[45,52,57,60,64]),("ven",m["ven"]-.1,m["ear"]-.1,[41,48,56,60,63]),("mar",m["mar"]-.35,m["jup"]-.1,[38,45,53,57,60]),("jup",m["jup"]-.1,m["sat"]-.1,[34,41,53,58,62]),("sat",m["sat"]-.1,m["ura"]-.1,[41,48,57,60,65]),("ura",m["ura"]-.1,m["nep"]-.1,[40,47,56,59,62]),("nep",m["nep"]-.1,m["t1"]-.1,[33,40,52,57,60])]
import os; NPY=D+"/audio/mus.npy"; KEEP="--keep" in sys.argv and os.path.exists(NPY)      # --keep: reuse the rendered music, only redo effects and mix
if KEEP: doors=[]
for k,a,b,c in doors:
    n=int((b-a)/B); half=2 if k in("ura","nep") else 1
    for i in range(0,n,half):
        t=a+i*B
        if i%4==0: P(mus,I.pluck(F(c[0]),.75,r,1.1,.35),t,.5,-.15)
        elif i%4==2: P(mus,I.pluck(F(c[1]),.5,r,.8,.4),t,.4,.1)
        up=c[2+[0,1,2,1,0,2,1,2][i%8]]
        P(mus,I.pluck(F(up+12),.45,r,.6,.6),t+(.04 if i%2 else 0),.23 if i%2 else .3,.35 if i%2 else -.35)
        if k=="mer": P(mus,I.pluck(F(up+24),.3,r,.3,.8),t+B/2,.16,.2)
        if k=="sat" and i%2==0: P(mus,I.glock(F(up+24),.4,r),t+B/2,.12,.4)
    P(mus,I.pad([F(x) for x in c[2:]],b-a-.2,.5,r,.5,.5,700 if k!="nep" else 450),a,.10)
tune=[(0,76),(1,79),(2,84)]                                 # E G C : the sound of home
for i,n in tune: P(mus,I.musicbox(F(n),.7,r,2.2),m["ear"]+.12+i*.42,.42,0)
P(mus,I.pad([F(48),F(55),F(64)],m["ear_end"]-m["ear"]+.1,.5,r,.4,.5,900),m["ear"]-.05,.13)
P(mus,I.musicbox(F(76),.6,r,2.6),m["t2"]-.75,.34)          # after the silence one note comes back
for i,n in tune: P(mus,I.musicbox(F(n),.6,r,2.6),w("d1","one")-.1+i*.42,.40)
# home: the tune opens up
t0=m["d2"]-.05; bar=1.52; prog=[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69]),(48,[60,64,67]),(43,[59,62,67]),(41,[57,60,65]),(48,[60,64,67])]
mel=[[(0,76),(1,79),(2,84)],[(0,83),(2,79)],[(0,81),(1,84),(2,88)],[(0,86),(2,84)],[(0,84),(1,79),(2,76)],[(0,79),(2,74)],[(0,77),(1,81),(2,84)],[(0,84)]]
for i,((bs,ch),q) in enumerate(zip(prog,mel)):
    t=t0+i*bar
    if t>T-.8: break
    L=min(bar,T-t-.6); P(mus,I.pad([F(x) for x in [bs]+ch],L if i<7 else 1.4,.6,r,.35,.6,1100),t,.17); P(mus,I.pluck(F(bs),.8,r,1.4,.3),t,.5)
    for j,x in enumerate([ch[0],ch[1],ch[2],ch[1]]): P(mus,I.vibes(F(x),.4,r,1.2),t+j*bar/4,.17,(-.3,.3)[j%2])
    for s,x in q: P(mus,I.musicbox(F(x),.7,r,2.2),t+s*bar/3,.36); P(mus,I.glock(F(x),.3,r),t+s*bar/3,.09,.2)
ir=d.make_ir(1.9,5); mus+=.22*d.convolve_st(mus,ir)
if KEEP: mus=np.load(NPY)
else: np.save(NPY,mus)
# ---------- effects
def knock(t,g=1):
    for i in range(3): P(fx,d.lp(G.push_thump(r),900)+d.modal(.3,[(190,1,.05),(420,.6,.035),(760,.3,.02)],r),t+i*.24,.55*g)
def wh(t,g=.35,dur=.5): P(fx,d.widen(G.whoosh(dur,r,.2),r),t-.2,g)
S={}; S["knock1"]=w("p1","knock")+.42; knock(S["knock1"])
for k in("mer","ven","ear","mar","jup","sat","ura","nep"): wh(m[k]-.08)
for i in range(14): P(fx,G.clink(r,2600,.05),m["mer"]+.35+i*.14,.10,(-.5,.5)[i%2])
hs=d.tt(2.4); P(fx,d.hp(r.standard_normal(len(hs)),2500)*np.exp(-hs/1.0)*(1-np.exp(-hs/.05)),w("mer","Four"),.05)
P(fx,d.modal(1.6,[(2100,1,.5),(3170,.7,.4),(4730,.4,.3),(6300,.3,.2)],r),w("mer","Minus"),.09)
S["blast"]=w("ven","An")-.05; P(fx,G.creak(.4,r,90,160),S["blast"]-.42,.25); P(fx,d.lp(d.colored(d.ns(1.3),r,1),1600)*np.exp(-d.tt(1.3)/.5),S["blast"],.28)
S["mknock"]=w("mar","and")-.05; knock(S["mknock"],.7); P(fx,G.breeze(3.2,r,.2),m["mar"]+.4,.8); S["storm"]=w("jup","storm")
P(fx,I.timpani(F(34),.9,r),m["jup"],.55); ru=d.tt(2.4); P(fx,d.widen(d.lp(d.colored(len(ru),r,1.6),140)*np.sin(np.pi*ru/2.4)**.7,r),S["storm"],.42)
for i in range(7): P(fx,I.glock(F([89,93,96,100,101,105,108][i]),.35,r),w("sat","All")+i*.07,.14,-.6+.2*i)
S["drop"]=w("sat","floor"); sl=d.tt(.75); P(fx,np.sin(d.phase(900*np.exp(-sl*1.7)))*np.sin(np.pi*sl/.75)**.5,S["drop"]+.02,.10)
S["tip"]=w("ura","Fell"); P(fx,G.creak(.75,r,60,130),S["tip"]-.1,.35); P(fx,G.push_thump(r),S["tip"]+.55,.8)
for i in range(12): P(fx,G.clink(r,1700,.04),w("ura","lasts")+i*.09,.09)
P(fx,G.breeze(m["t1"]-m["nep"]+2.2,r,.34,.4,1300),m["nep"],.9); S["puff"]=w("nep","birthday")+.35; P(fx,d.bp(r.standard_normal(d.ns(.4)),500,3000,1)*np.exp(-d.tt(.4)/.12),S["puff"],.12)
stamps=[m[k+"_no"] for k in("mer","ven","mar","jup","sat","ura","nep")]
for t in stamps: P(fx,d.lp(G.push_thump(r),1500),t-.02,.75)
S["seven"]=w("p1","Seven")
for i in range(7): P(fx,I.pluck(F(40+i),.8,r,.4,.7),S["seven"]+.05+i*.13,.35)
S["open"]=m["d2_end"]-.05; P(fx,G.creak(.5,r,120,220),S["open"]-.2,.12); P(fx,G.bird_chirps(4,r,.9),m["k1"]-.1,.16,.4); P(fx,d.lp(G.water_bed(1.4,r),3000),w("k1","water")-.3,.16)
S["endknock"]=m["e2_end"]+.25; knock(S["endknock"],.75)
# silence after "No more doors": wind dies, nothing else
a,b=int((m["t1_end"]+.35)*SR),int((m["t2"]-.85)*SR); g=np.ones(N); n=int(.35*SR); g[a:a+n]=np.linspace(1,0,n); g[a+n:b]=0; fx*=g; mus*=g
fx+=.10*d.convolve_st(fx,ir)
# ---------- mix: voice in front, music ducks under it
def lvl(x,db): return x*10**((db-A.lufs(x.T,SR))/20)
V=lvl(d.peq(d.hp(np.stack([v,v]),75),3200,2,1),-15); mus=lvl(mus,-25.5); fx=lvl(fx,-25)
h=480; e=np.array([np.sqrt((V[0][i:i+h]**2).mean()) for i in range(0,N,h)]); on=np.convolve(e>.012,np.ones(25)/25,"same"); duck=10**(-5*np.interp(np.arange(N),np.arange(len(on))*h,np.minimum(1,on*1.6))/20)
mix=V+mus*duck*1.45+fx; f=int(.5*SR); mix[:,-f:]*=np.linspace(1,0,f)
y,rep=A.master(mix.T,SR); sf.write(D+"/audio/music.wav",y,SR,subtype="PCM_16"); print(rep,round(T,2)); vr=A.lufs((mus*duck*1.45+fx).T,SR)-A.lufs(V.T,SR); print("music+fx against voice",round(vr,1),"dB")
json.dump({**m,**{k:round(float(x),3) for k,x in S.items()},"T":T},open(D+"/audio/marks_all.json","w"))
subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",D+"/audio/music.wav","-c:a","aac","-aac_coder","fast","-b:a","256k",D+"/audio/music.m4a"],check=True); print("m4a",A.measure(D+"/audio/music.wav"))
