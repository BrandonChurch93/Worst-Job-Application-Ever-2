import numpy as np, wave, csv, os
w=wave.open([f for f in os.listdir('.') if f.endswith('.wav')][0]); sr=w.getframerate(); n=w.getnframes(); ch=w.getnchannels()
x=np.frombuffer(w.readframes(n),dtype='<i2').reshape(-1,ch).astype(float)[:,0]/32768
print('ch',ch,'len',len(x)/sr,'peak dBFS',20*np.log10(np.abs(x).max()))
sp=np.array([float(r['speed']) for r in csv.DictReader(open('made-up-numbers-2.csv'))])
def lv(a,b): s=x[int(a*sr):int(b*sr)]; return 10*np.log10(np.mean(s*s)+1e-12)
F=sr//60
fl=np.array([lv(i/60,(i+1)/60) for i in range(360)])   # per frame level
e10=np.array([lv(i/100,(i+1)/100) for i in range(600)])
e50=np.array([lv(i/20,(i+1)/20) for i in range(120)])
print('lowest 10ms from 1.0:',e10[100:].min().round(1),'at',(100+e10[100:].argmin())/100)
print('50ms from 0.0:'); print(' '.join(f'{v:.0f}' for v in e50))
# dips >6 dB within 0.1 s in 50ms
for i in range(20,118):
    for k in (1,2):
        if e50[i]-e50[i+k]>6: print('dip',i/20,e50[i].round(1),(i+k)/20,e50[i+k].round(1))
# Test B: 6 frames vs next 6
g=lambda a: 10*np.log10(np.mean(x[a*F:(a+6)*F]**2)+1e-12)
worst=[]
for a in range(60,348):
    d=g(a)-g(a+6); ds=sp[a]-sp[min(a+11,359)]
    worst.append((d,a,ds))
worst.sort(reverse=True); print('Test B worst falls (dB, frame, speed fall):',[(round(d,1),a,round(s,2)) for d,a,s in worst[:8]])
# blows: 10 ms loudest around each, and the bed just before
for name,fr in [('spring',60),('sling',180),('door',210),('throw',240)]:
    t=fr/60; i=int(t*100)
    print(name,'10ms max in +-30ms',e10[i-3:i+4].max().round(1),'bed 100-20 ms before',lv(t-0.10,t-0.02).round(1),'100 ms after hit(+50..150)',lv(t+0.05,t+0.15).round(1))
print('10ms 0.90-1.30:',' '.join(f'{v:.0f}' for v in e10[90:130]))
print('10ms 2.95-3.15:',' '.join(f'{v:.0f}' for v in e10[295:315]))
print('10ms 3.45-4.60:',' '.join(f'{v:.0f}' for v in e10[345:460]))
# spectra by tenth
print('t speed lvl cent >1k <200')
W=4800
for i in range(0,len(x)-W+1,W):
    s=x[i:i+W]; S=np.abs(np.fft.rfft(s*np.hanning(W)))**2; f=np.fft.rfftfreq(W,1/sr)
    print(f'{i/sr:4.1f} {sp[int(i/sr*60):int(i/sr*60)+6].mean():5.2f} {10*np.log10(np.mean(s*s)+1e-12):6.1f} {np.sum(f*S)/S.sum():6.0f} {S[f>1000].sum()/S.sum():.2f} {S[f<200].sum()/S.sum():.2f}')
# knock onsets after throw: find peaks in 5 ms env 4.0-6.0
e5=np.array([lv(i/200,(i+1)/200) for i in range(1200)])
pk=[i/200 for i in range(801,1199) if e5[i]>e5[i-1]+3 and e5[i]>=e5[i+1] and e5[i]>-22]
print('onsets after 4.0 (s, frame, dB):',[(p,round(p*60),e5[int(p*200)].round(1)) for p in pk])
