import numpy as np, soundfile as sf, json, sys, hashlib
# usage: splice48.py OUT.wav "40-61,70-91" [fade_in_bars]
SR=48000; BAR1=0.255024; BAR=1.904995; XF=960; GAP=480
y,sr=sf.read('/home/user/workspace/wja-scratch/music/work/track48.wav',dtype='float64'); assert sr==SR
def line(b): return int(round((BAR1+(b-1)*BAR)*SR))
spec=sys.argv[2]; runs=[tuple(int(v) for v in r.split('-')) for r in spec.split(',')]
w=np.linspace(0,1,XF,endpoint=False)[:,None]
out=[]; rows=[]; at=0
for k,(a,b) in enumerate(runs):
    s=line(a) if k==0 else line(a)-GAP           # first run starts exactly on its bar line
    e=line(b+1)-GAP if k<len(runs)-1 else min(len(y), line(b+1)+ (len(y)-line(92)) if b==91 else line(b+1))
    seg=y[s:e].copy()
    if k<len(runs)-1:
        na=runs[k+1][0]; ns=line(na)-GAP-XF
        seg[-XF:]=seg[-XF:]*(1-w)+y[ns:ns+XF]*w
    out.append(seg); rows.append(dict(source_bars=[a,b],source_samples=[s,e],output_sample=at,output_s=round(at/SR,4))); at+=len(seg)
z=np.concatenate(out)
fb=float(sys.argv[3]) if len(sys.argv)>3 else 0
if fb>0:
    n=int(fb*BAR*SR); z[:n]*=(np.linspace(0,1,n)**2)[:,None]
sf.write(sys.argv[1],z,SR,subtype='PCM_16')
h=hashlib.sha256(open(sys.argv[1],'rb').read()).hexdigest()
order=[b for a,bb in runs for b in range(a,bb+1)]
json.dump(dict(spec=spec,sr=SR,samples=len(z),seconds=round(len(z)/SR,4),sha256=h,crossfade_samples=XF,gap_samples=GAP,fade_in_bars=fb,pieces=rows,source_bars=order),open(sys.argv[1].replace('.wav','.json'),'w'),indent=1)
print('MEASURED',spec,len(z),'samples',round(len(z)/SR,4),'s sha256',h[:16],'bars',len(order))
for r in rows: print(' ',r)
