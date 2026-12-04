import numpy as np, soundfile as sf, json
m=json.load(open('../map/map.json'))
x,sr=sf.read('../map/decoded.wav'); x=x.mean(1) if x.ndim>1 else x
bar1=m['grid']['bar1_s']; bar=m['meter']['bar_s']
w=int(sr*0.01); n=len(x)//w
r=10*np.log10((x[:n*w].reshape(n,w)**2).mean(1)+1e-12)
ref=np.percentile(r,95)
print('level reference (95th pct of 10 ms RMS) dBFS', round(float(ref),2))
def pos(t):
    b=(t-bar1)/bar; bi=int(np.floor(b)); beat=(b-bi)*4
    return f"{bi+1}.{int(beat)+1}+{round((beat-int(beat))*bar/4*1000):d}ms"
# quiet runs: below ref-20 for >=150 ms
q=r<ref-20
runs=[];i=0
while i<n:
    if q[i]:
        j=i
        while j<n and q[j]: j+=1
        if j-i>=15: runs.append((i*0.01,j*0.01,float(r[i:j].mean()-ref)))
        i=j
    else: i+=1
print('quiet runs (20 dB or more under the reference, 150 ms or longer):')
for a,b,l in runs: print(f"  {a:8.2f} to {b:8.2f} s  {b-a:5.2f} s  mean {l:6.1f} dB  from {pos(a)} to {pos(b)}")
# onset time at key bar lines: first 10ms window within +-150ms where level rises 6 dB over the previous 50 ms mean
x2=x
w2=int(sr*0.002); n2=len(x)//w2
r2=10*np.log10((x[:n2*w2].reshape(n2,w2)**2).mean(1)+1e-12)
for b in [4,7,9,17,25,33,40,42,46,54,62,72,80,82,84,86,88,90]:
    t=bar1+(b-1)*bar
    i0=int((t-0.12)/0.002); i1=int((t+0.12)/0.002)
    seg=r2[i0:i1]; d=np.array([seg[k:k+5].mean()-seg[max(0,k-25):k].mean() if k>=10 else 0 for k in range(len(seg)-5)])
    k=int(np.argmax(d)); print(f"bar {b:2d} line at {t:8.3f} s: steepest rise {d[k]:5.1f} dB at {(i0+k)*0.002:8.3f} s ({((i0+k)*0.002-t)*1000:+5.0f} ms)")
# last hit region and tail
for a in np.arange(172.0,174.56,0.2):
    i=int(a/0.01); print(f"  {a:6.1f} s {r[i:i+20].mean()-ref:6.1f} dB", end=';')
print()
for a in np.arange(0,1.0,0.1):
    i=int(a/0.01); print(f"  {a:4.1f} s {r[i:i+10].mean()-ref:6.1f} dB", end=';')
print()
