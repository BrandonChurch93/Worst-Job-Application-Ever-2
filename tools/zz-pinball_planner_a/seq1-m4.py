import numpy as np, wave, os
w=wave.open([f for f in os.listdir('.') if f.endswith('.wav')][0]); sr=w.getframerate(); n=w.getnframes(); ch=w.getnchannels()
x=np.frombuffer(w.readframes(n),dtype='<i2').reshape(-1,ch).astype(float)
print('chan diff',np.abs(x[:,0]-x[:,1]).max(),'len s',n/sr); x=x[:,0]/32768
print('peak',20*np.log10(np.abs(x).max()))
def lv(a,b): s=x[int(round(a*sr)):int(round(b*sr))]; return 10*np.log10(np.mean(s*s)+1e-13)
N=int(n/sr*100); e10=np.array([lv(i/100,(i+1)/100) for i in range(N)])
fr=np.array([lv(i/60,(i+1)/60) for i in range(288)])
print('lowest 10ms from launch (2.5s):',e10[250:].min().round(1),'at',(250+e10[250:].argmin())/100)
e50=np.array([lv(i/20,(i+1)/20) for i in range(96)])
print('50ms from 0:',' '.join(f'{v:.0f}' for v in e50))
for i in range(50,94):
    for k in (1,2):
        if e50[i]-e50[i+k]>6: print('dip>6dB',i/20,e50[i].round(1),(i+k)/20,e50[i+k].round(1))
print('per-frame level n 145-170:',' '.join(f'{v:.0f}' for v in fr[145:171]))
print('per-frame level n 225-287:'); print(' '.join(f'{i}:{v:.0f}' for i,v in zip(range(225,288),fr[225:288])))
g=lambda a: lv(a/60,(a+6)/60)
tb=sorted([(g(a)-g(a+6),a) for a in range(150,276)],reverse=True)[:8]; print('six-frame falls, whole lay, worst:',[(round(d,1),a) for d,a in tb])
print('six-frame groups from 219:',[(a,round(g(a),1)) for a in range(219,283,6)])
print('roll bed 3.0-3.9 s (n180-234) level',lv(3.0,3.9).round(1),' 2.7-3.0',lv(2.7,3.0).round(1))
# 5 ms windows at the end, n 270-288
print('5ms windows from n=270 (t=4.5):',' '.join(f'{lv(4.5+i*0.005,4.505+i*0.005):.0f}' for i in range(60)))
print('5ms windows n 236-250 (t=3.933):',' '.join(f'{lv(3.933+i*0.005,3.938+i*0.005):.0f}' for i in range(48)))
print('t lvl cent >1k <200')
W=4800
for i in range(int(2.4*sr),len(x)-W+1,W):
    s=x[i:i+W]; S=np.abs(np.fft.rfft(s*np.hanning(W)))**2; f=np.fft.rfftfreq(W,1/sr)
    print(f'{i/sr:4.1f} n{i/sr*60:5.0f} {10*np.log10(np.mean(s*s)):6.1f} {np.sum(f*S)/S.sum():6.0f} {S[f>1000].sum()/S.sum():.2f} {S[f<200].sum()/S.sum():.2f}')
print('before launch 10ms 2.30-2.50:',' '.join(f'{v:.0f}' for v in e10[230:250]))
print('0-0.3s 10ms:',' '.join(f'{v:.0f}' for v in e10[0:30]))
