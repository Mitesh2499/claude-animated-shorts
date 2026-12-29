"""narration pieces -> one timeline: audio/narration.wav, src/words.json, audio/marks.json (named seconds)"""
import json,sys,os
import numpy as np, soundfile as sf
D=sys.argv[1]; SR=24000
# item, gap before it, gap before its "Not home."
P=[("p1",.2,0),("mer",1.15,.5),("ven",.42,.5),("ear",.42,0),("mar",.65,.75),("jup",.42,.5),("sat",.42,.5),("ura",.42,.5),("nep",.45,.75),("t1",.9,0),("t2",1.9,0),("d1",1.0,0),("d2",.55,0),("k1",.55,0),("k2",.7,0),("e1",1.15,0),("e2",.55,0)]
show={"Four hundred and thirty":"430","a hundred and eighty":"180"}
t=0; W=[]; out=np.zeros(SR*90,np.float32); M={}
def put(y,at):
    y=y.copy(); n=int(.012*SR); y[:n]*=np.linspace(0,1,n); y[-n:]*=np.linspace(1,0,n); i=int(at*SR); out[i:i+len(y)]+=y
for k,gap,ref in P:
    y,_=sf.read(f"{D}/audio/voice/{k}.wav",dtype="float32"); m=json.load(open(f"{D}/audio/voice/{k}.wav.marks.json",encoding="utf8"))
    h=120; e=np.array([np.abs(y[i:i+h]).max() for i in range(0,len(y)-h,h)]); on=np.where(e>.012)[0]; a,b=max(0,on[0]*h/SR-.04),min(len(y)/SR,on[-1]*h/SR+.09); t+=gap; M[k]=t; cut=None
    if ref:
        q=next(s for s,_,w in m if w=="Not"); r=range(int((q-.22)*SR/h),int((q+.12)*SR/h)); E=np.convolve(e,np.ones(5)/5,"same"); cut=min(r,key=lambda i:E[i])*h/SR
        put(y[int(a*SR):int(cut*SR)],t); t2=t+(cut-a)
        # silence already inside the recording counts
        last=on[on*h/SR<cut][-1]*h/SR; first=on[on*h/SR>=cut][0]*h/SR; has=first-last; extra=max(0,ref-has); put(y[int(cut*SR):int(b*SR)],t2+extra); M[k+"_no"]=t2+extra+(first-cut); end=t2+extra+(b-cut)
    else: put(y[int(a*SR):int(b*SR)],t); extra=0; end=t+b-a
    for i,(s,z,w) in enumerate(m):
        s=max(s,a+.04); sh=t-a+(extra if cut is not None and s>=cut-.15 and w in("Not","home.") else 0); W.append([round(s+sh,3),round(max(z,s+.1)+sh,3),w,k])
    M[k+"_end"]=end; t=end
out=out[:int((t+1.9)*SR)]; sf.write(D+"/audio/narration.wav",out,SR)
json.dump(W,open(D+"/audio/words.json","w",encoding="utf8")); json.dump({k:round(v,3) for k,v in M.items()},open(D+"/audio/marks.json","w")); print(round(len(out)/SR,2),{k:round(v,2) for k,v in M.items()})
print([(w[0],w[2]) for w in W])
