import numpy as np, soundfile as sf, scipy.signal as ss, json
m=json.load(open('../map/map.json'))
x,sr=sf.read('../map/decoded.wav'); x=x.mean(1) if x.ndim>1 else x
bar1=m['grid']['bar1_s']; bar=m['meter']['bar_s']; nb=len(m['bars'])
hop=220; n=2048
f,t,Z=ss.stft(x,sr,nperseg=n,noverlap=n-hop,boundary=None,padded=False)
t=t  # centre times
A=np.abs(Z); M=np.log1p(100*A)
def flux(lo,hi):
    b=(f>=lo)&(f<hi); d=np.diff(M[b],axis=1); d[d<0]=0
    return np.concatenate([[0],d.sum(0)])
def band_db(lo,hi):
    b=(f>=lo)&(f<hi); return 10*np.log10((A[b]**2).sum(0)+1e-12)
fl={'L':flux(30,110),'M':flux(160,2500),'H':flux(6000,16000)}
for k in fl:
    e=fl[k]; fl[k]=e/np.percentile(e,99.5)
db={'all':band_db(20,20000),'lo':band_db(20,120),'mid':band_db(200,2500),'hi':band_db(6000,20000)}
ref=max(np.percentile(db['all'],99),-200)
def digits(v):
    return ''.join(str(int(min(9,max(0,round(c*9))))) for c in v)
rows=[]
spec=[]
print('bar  t_s     lvl  lo   hi   | low-band onsets 16ths | mid onsets 16ths    | high onsets 16ths')
for b in range(nb):
    t0=bar1+b*bar
    cells={k:[] for k in fl}
    for c in range(16):
        tc=t0+c*bar/16
        w=(t>=tc-0.025)&(t<tc+0.035)
        for k in fl: cells[k].append(fl[k][w].max() if w.any() else 0)
    w=(t>=t0)&(t<t0+bar)
    lv={k:10*np.log10(np.mean(10**(db[k][w]/10))) - ref for k in db}
    spec.append(M[:,w].mean(1))
    rows.append(dict(bar=b+1,t=round(t0,3),lvl=round(lv['all'],1),lo=round(lv['lo'],1),mid=round(lv['mid'],1),hi=round(lv['hi'],1),L=digits(cells['L']),M=digits(cells['M']),H=digits(cells['H'])))
    r=rows[-1]
    print(f"{r['bar']:3d} {r['t']:8.3f} {r['lvl']:5.1f} {r['lo']:5.1f} {r['hi']:5.1f} | {r['L'][:4]} {r['L'][4:8]} {r['L'][8:12]} {r['L'][12:]} | {r['M'][:4]} {r['M'][4:8]} {r['M'][8:12]} {r['M'][12:]} | {r['H'][:4]} {r['H'][4:8]} {r['H'][8:12]} {r['H'][12:]}")
S=np.array(spec); S=S/np.linalg.norm(S,axis=1,keepdims=True)
nov=[0]+[float(1-S[i]@S[i-1]) for i in range(1,nb)]
top=np.argsort(nov)[::-1][:16]
print('novelty at bar lines (bar that begins, distance):', sorted([(int(i+1), round(nov[i]*1000,1)) for i in top]))
json.dump(dict(rows=rows,nov=nov),open('bars.json','w'))
