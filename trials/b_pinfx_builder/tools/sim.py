import sys, json, numpy as np
d='d15/out/work/pinfx/way1'
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
D={}
for f in range(6564,6627):
    try: c=json.load(open(f'{d}/{f}.json'))
    except Exception: continue
    x=c.get('pfx'); m=c.get('pfxCam')
    if not x or not m: continue
    M=np.array(m).reshape(4,4).T
    hv=(M@np.array(x['P']+[1.0]))[:3]; eh=-hv/np.linalg.norm(hv)
    D[f]={}
    for L,fi,dx,dy,dz in x['out']:
        w=(M@np.array([dx,dy,dz,0.0]))[:3]; w/=np.linalg.norm(w); wp=w-eh*np.dot(w,eh)
        s=np.linalg.norm(wp); D[f][L]=(wp[:2]/max(np.linalg.norm(wp[:2]),1e-6), s)
def run(L,rise,floor,lo,hi,mean,gap):
    out={}
    for f in sorted(D):
        v=np.zeros(2); n=0
        for m in range(mean):
            g=f-m*gap
            if g not in D: continue
            dxy,s=D[g][L]; w=sm(lo,hi,s)
            q=np.array([dxy[0]*w, max(dxy[1]*w,floor)+rise]); q/=np.linalg.norm(q); v+=q; n+=1
        out[f]=np.degrees(np.arctan2(v[1],v[0]))
    fs=sorted(out); turns=[((out[b]-out[a]+180)%360)-180 for a,b in zip(fs,fs[1:])]
    worst=max(turns,key=abs); wf=fs[1:][int(np.argmax(np.abs(turns)))]
    return out,turns,worst,wf
for L in (0.6,1,1.5):
  for rise,floor in ((0.22,-9),(0.45,-0.15),(0.6,-0.2),(0.8,-0.3)):
    for mean,gap in ((3,2),(4,2)):
        out,turns,worst,wf=run(L,rise,floor,0.1,0.5,mean,gap)
        big=sum(1 for t in turns if abs(t)>15)
        print(f'L {L} rise {rise} floor {floor} mean {mean}: worst turn {worst:+.0f} at {wf}; over 15 deg on {big} frames; angles 6570 {out[6570]:.0f} 6580 {out[6580]:.0f} 6590 {out[6590]:.0f} 6594 {out[6594]:.0f} 6597 {out[6597]:.0f} 6600 {out[6600]:.0f} 6604 {out[6604]:.0f} 6608 {out[6608]:.0f} 6613 {out[6613]:.0f} 6618 {out[6618]:.0f} 6621 {out[6621]:.0f} 6626 {out[6626]:.0f}')
