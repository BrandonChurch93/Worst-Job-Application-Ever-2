import numpy as np, wave, csv, os
w=wave.open([f for f in os.listdir('.') if f.endswith('.wav')][0]); sr=w.getframerate(); n=w.getnframes()
x=np.frombuffer(w.readframes(n),dtype='<i2').reshape(-1,2).astype(float)[:,0]/32768
rows=list(csv.DictReader(open('made-up-numbers.csv'))); sp=np.array([float(r['speed']) for r in rows]); st=[r['state'] for r in rows]
print('states:',{s:(min(i for i,v in enumerate(st) if v==s),max(i for i,v in enumerate(st) if v==s)) for s in set(st)})
print('speed at n=60,120,179,180,209,210,254,255,300,359:',[sp[i] for i in (60,120,179,180,209,210,254,255,300,359)])
W=2400; L=[];C=[];H=[]
for i in range(0,len(x),W):
    s=x[i:i+W]; S=np.abs(np.fft.rfft(s*np.hanning(W)))**2; f=np.fft.rfftfreq(W,1/sr)
    L.append(10*np.log10(np.mean(s*s)+1e-12)); C.append(np.sum(f*S)/S.sum()); H.append(S[f>1000].sum()/S.sum())
L=np.array(L);C=np.array(C);H=np.array(H); t=np.arange(len(L))*0.05
print('50ms levels from 1.0:'); print(' '.join(f'{v:.0f}' for v in L[20:]))
hits=[1.0,3.0,3.5,4.25]
print('dips >6 dB within 0.1 s (after 1.0 s):')
for i in range(20,len(L)-2):
    for k in (1,2):
        if L[i]-L[i+k]>6:
            near=min(abs(t[i]-h) for h in hits)<=0.1 or min(abs(t[i+k]-h) for h in hits)<=0.1
            print(f'  {t[i]:.2f} {L[i]:.1f} -> {t[i+k]:.2f} {L[i+k]:.1f}  hit beside: {near}')
# speed per 50ms window
spw=np.array([sp[int(i*3):int(i*3)+3].mean() for i in range(len(L))])
def corr(a,b): return np.corrcoef(a,b)[0,1]
roll=[i for i in range(len(L)) if (1.15<=t[i]<2.95) or (3.15<=t[i]<3.45) or (4.4<=t[i]<6.0)]
print('roll windows:',len(roll),'corr level~speed',corr(L[roll],spw[roll]),'corr centroid~speed',corr(C[roll],spw[roll]),'corr >1k~speed',corr(H[roll],spw[roll]))
p=np.polyfit(spw[roll],L[roll],1); print('slope dB/point',p[0],'resid sd',np.std(L[roll]-np.polyval(p,spw[roll])))
print('centroid: mean',C[roll].mean(),'sd',C[roll].std(),'min',C[roll].min(),'max',C[roll].max())
# neighbour jumps in centroid
r=np.array(roll); j=[abs(np.log2(C[a+1]/C[a])) for a in r if a+1 in roll]; print('neighbour centroid jumps: median octaves',np.median(j),'share >1 octave',np.mean(np.array(j)>1))
# first vs last second of roll
for a,b in [(1.2,2.0),(2.0,2.95),(4.4,5.2),(5.2,6.0)]:
    m=[i for i in roll if a<=t[i]<b]; print(a,b,'speed',spw[m].mean().round(2),'lvl',L[m].mean().round(1),'cent',C[m].mean().round(0),'>1k',H[m].mean().round(3))
print('door 3.5-4.25 mean lvl',10*np.log10(np.mean(x[int(3.5*sr):int(4.25*sr)]**2)),'roll 3.0-3.5',10*np.log10(np.mean(x[int(3.1*sr):int(3.5*sr)]**2)),'3.55-3.80',10*np.log10(np.mean(x[int(3.55*sr):int(3.8*sr)]**2)))
