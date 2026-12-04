import numpy as np, wave, os
w=wave.open([f for f in os.listdir('.') if f.endswith('.wav')][0]); sr=w.getframerate(); n=w.getnframes()
x=np.frombuffer(w.readframes(n),dtype='<i2').reshape(-1,2).astype(float)[:,0]/32768
def lv(a,b): s=x[int(round(a*sr)):int(round(b*sr))]; return 10*np.log10(np.mean(s*s)+1e-13)
F=lambda a,b: lv(a/60,b/60)
print('246-254 (9 fr, my window):',F(246,255).round(1),' 245-253:',F(245,254).round(1),' roll 228-236:',F(228,237).round(1))
print('turn1 243-255',F(243,255).round(1),'turn1 w/o strike 247-255',F(247,255).round(1),'turn2 255-265',F(255,265).round(1),'turn3 265-273',F(265,273).round(1),'last3 273-276',F(273,276).round(1),'throw 276-279',F(276,279).round(1))
print('2ms windows 2.470-2.530:',' '.join(f'{lv(2.47+i*0.002,2.472+i*0.002):.0f}' for i in range(30)))
print('5ms windows door n243..276:')
for a in range(243,277): print(a,' '.join(f'{lv(a/60+i/300+0,a/60+(i+1)/300):.1f}' for i in range(3)), end=' | ')
print()
# 10ms max throw and before
e=lambda a,b:max(lv(a/60+i*0.01,a/60+(i+1)*0.01) for i in range(int((b-a)/60*100)))
print('10ms max: throw 276-279',round(e(276,279),1),' 264-276',round(e(264,276),1),' strike 243-246',round(e(243,246),1),'launch 150-153',round(e(150,153),1),'283-286',round(e(283,286),1),'sling 239-242',round(e(239,242),1))
# floor: quiet stretch spectrum
q=[(lv(i/100,(i+1)/100),i) for i in range(0,250)]
quiet=[i for v,i in q if v<-58]; print('n quiet 10ms windows in cup',len(quiet),'levels min/median/max of those',np.min([v for v,i in q if v<-58]).round(1),np.median([v for v,i in q if v<-58]).round(1))
# longest quiet run
runs=[];s=None
for i in range(250):
    if q[i][0]<-57:
        if s is None:s=i
    else:
        if s is not None: runs.append((i-s,s));s=None
runs.sort(reverse=True);print('longest quiet runs (10ms units,start)',runs[:4])
L,s0=runs[0]; seg=x[int(s0/100*sr):int((s0+L)/100*sr)]
print('floor seg level',10*np.log10(np.mean(seg**2)).round(2),'len s',L/100)
W=2048; hop=1024; P=np.mean([np.abs(np.fft.rfft(seg[i:i+W]*np.hanning(W)))**2 for i in range(0,len(seg)-W,hop)],axis=0); f=np.fft.rfftfreq(W,1/sr)
Pd=10*np.log10(P+1e-20)
# line check: bin over median of neighbours +-20 bins
from numpy.lib.stride_tricks import sliding_window_view
med=np.array([np.median(Pd[max(0,i-20):i+21]) for i in range(len(Pd))])
ex=Pd-med; top=np.argsort(ex)[-5:][::-1]; print('largest bins over neighbours dB:',[(int(f[i]),round(ex[i],1)) for i in top])
for lo,hi in [(20,100),(100,200),(200,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,16000),(16000,24000)]:
    m=(f>=lo)&(f<hi); print(f'{lo}-{hi}: {10*np.log10(P[m].sum()/P.sum()):.1f} dB of floor',end='; ')
print()
# 16-bit quantisation: floor rms in LSB
print('floor rms in LSB',np.sqrt(np.mean(seg**2))*32768)
# tick at frame 42
print('10ms 0.60-0.85:',' '.join(f'{lv(0.6+i*0.01,0.61+i*0.01):.0f}' for i in range(25)))
