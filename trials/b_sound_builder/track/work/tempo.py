import numpy as np, soundfile as sf, scipy.signal as ss, json, sys
x,sr=sf.read('/home/user/workspace/wja-scratch/music/map/decoded.wav')
if x.ndim>1: x=x.mean(1)
hop=240; n=2048
f,t,Z=ss.stft(x,sr,nperseg=n,noverlap=n-hop,boundary=None,padded=False)
M=np.log1p(100*np.abs(Z))
fps=sr/hop
def flux(lo,hi):
    b=(f>=lo)&(f<hi)
    d=np.diff(M[b],axis=1); d[d<0]=0
    e=d.sum(0); e=np.concatenate([[0],e])
    return e
env={'all':flux(30,16000),'low':flux(30,120),'mid':flux(150,2500),'high':flux(6000,16000)}
t0=n/2/sr
np.save('/home/user/workspace/wja-scratch/music/work/env.npy',np.array([env[k] for k in ['all','low','mid','high']]))
out={}
def score(e,bpm,div=1):
    # comb score: best phase sum of envelope at grid of period 60/bpm/div
    per=60/bpm/div*fps
    L=len(e); best=(-1,0)
    k=np.arange(int(L/per)-1)
    for ph in np.linspace(0,per,48,endpoint=False):
        idx=np.round(ph+k*per).astype(int); idx=idx[idx<L]
        s=e[idx].mean()
        if s>best[0]: best=(s,ph)
    return best
for name in ['all','low','mid','high']:
    e=env[name]-ss.medfilt(env[name],kernel_size=41); e[e<0]=0
    e=e/ (e.std()+1e-9)
    ac=np.correlate(e[:int(60*fps)*1],e[:int(60*fps)],'full') if False else None
    # autocorrelation by fft
    E=np.fft.rfft(e,2*len(e)); a=np.fft.irfft(E*np.conj(E))[:len(e)]
    lags=np.arange(len(a)); bp=60*fps/np.maximum(lags,1)
    m=(bp>50)&(bp<260)
    pk,_=ss.find_peaks(a[m]); pk=pk[np.argsort(a[m][pk])[::-1][:8]]
    out[name]=[(round(float(bp[m][i]),2), round(float(a[m][i]/a[0]),3)) for i in pk]
    print(name, out[name])
# fine global search with the 'all' envelope at eighth-note comb, long-range (sensitive to small bpm error)
e=env['all']-ss.medfilt(env['all'],kernel_size=41); e[e<0]=0; e/=e.std()
res=[]
for bpm in np.arange(120,132,0.01):
    res.append((score(e,bpm,2)[0],bpm))
res.sort(reverse=True)
print('global eighth comb top', [(round(b,2),round(s,3)) for s,b in res[:10]])
for lo,hi in [(60,70),(80,100),(100,120),(132,160),(160,200),(240,260)]:
    r=[(score(e,b,1)[0],b) for b in np.arange(lo,hi,0.02)]; r.sort(reverse=True)
    print('range',lo,hi,[(round(b,2),round(s,3)) for s,b in r[:3]])
