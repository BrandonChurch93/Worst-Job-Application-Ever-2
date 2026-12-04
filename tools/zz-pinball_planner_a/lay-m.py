import numpy as np, wave
w=wave.open([f for f in __import__('os').listdir('.') if f.endswith('.wav')][0]); sr=w.getframerate(); n=w.getnframes()
x=np.frombuffer(w.readframes(n),dtype='<i2').reshape(-1,2).astype(float)/32768
print('chan diff max',np.abs(x[:,0]-x[:,1]).max()); x=x[:,0]
def db(v): return 20*np.log10(max(v,1e-9))
def rms(a): return np.sqrt(np.mean(a*a))
# 10 ms env
W=480; env=np.array([rms(x[i:i+W]) for i in range(0,len(x)-W+1,W)]); edb=20*np.log10(np.maximum(env,1e-9))
t=np.arange(len(env))*0.01
print('min 10ms after 1.0:',edb[100:].min(),'at',t[100:][edb[100:].argmin()])
# 50 ms table: level, centroid, share>1k, share<200
print('t  lvl  cent  >1k  <200')
W=4800
for i in range(0,len(x)-W+1,W):
    s=x[i:i+W]; S=np.abs(np.fft.rfft(s*np.hanning(W)))**2; f=np.fft.rfftfreq(W,1/sr)
    print(f'{i/sr:4.1f} {db(rms(s)):6.1f} {np.sum(f*S)/S.sum():6.0f} {S[f>1000].sum()/S.sum():.3f} {S[f<200].sum()/S.sum():.3f}')
# biggest falls: level drop over 60 ms (6 windows) after 1.0s
d=edb[6:]-edb[:-6]
idx=np.argsort(d)[:12]
print('largest drops over 60ms:',[(round(t[i],2),round(edb[i],1),round(edb[i+6],1)) for i in sorted(idx) if t[i]>=1.0])
# 20ms env around events
for a,b in [(0.98,1.3),(2.96,3.2),(3.46,4.4)]:
    print(a,b,' '.join(f'{v:.0f}' for v in edb[int(a*100):int(b*100)]))
# modulation spectrum of envelope 1.2-2.9 s (2 ms env)
W=96; e=np.array([rms(x[i:i+W]) for i in range(int(1.2*sr),int(2.9*sr),W)]); e=e/e.mean()-1
M=np.abs(np.fft.rfft(e*np.hanning(len(e)))); fm=np.fft.rfftfreq(len(e),0.002)
print('mod depth (std/mean) 2ms env:',e.std())
top=np.argsort(M[1:])[::-1][:8]+1; print('mod peaks Hz:',[(round(fm[i],1),round(M[i]/len(e)*4,3)) for i in top])
for a,b in [(4.4,5.9)]:
    e=np.array([rms(x[i:i+W]) for i in range(int(a*sr),int(b*sr),W)]); e=e/e.mean()-1; print('mod depth after door',e.std())
