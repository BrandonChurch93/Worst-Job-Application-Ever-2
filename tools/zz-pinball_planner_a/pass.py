# usage: pass.py <dir> <film>  -> frames in <dir>/f/%04d.jpg (960 wide), change by frame in <dir>/d.npy
import sys, os, subprocess, glob, numpy as np
from PIL import Image
d, film = sys.argv[1], sys.argv[2]
os.makedirs(f'{d}/f', exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',film,'-q:v','3',f'{d}/f/%04d.jpg'],check=True)
fs=sorted(glob.glob(f'{d}/f/*.jpg')); print('frames',len(fs))
g=[np.asarray(Image.open(f).convert('L').resize((480,270)),float) for f in fs]
c=np.array([np.abs(g[i]-g[i-1]).mean() for i in range(1,len(g))]); np.save(f'{d}/d.npy',c)
print('share of steps under 2 (near-still):',round((c<2).mean(),3),'under 1:',round((c<1).mean(),3),'median',round(np.median(c),1))
runs=[];s=None
for i,v in enumerate(c):
    if v<2 and s is None: s=i
    if v>=2 and s is not None:
        if i-s>=6: runs.append((s+1,i,i-s))
        s=None
if s is not None and len(c)-s>=6: runs.append((s+1,len(c),len(c)-s))
print('near-still runs of 6 or more (first frame index from 0, end, length):',runs)
print('steps over 45 (cut-like), index from 0:',[(i+1,round(v,0)) for i,v in enumerate(c) if v>45])
dark=[i for i,x in enumerate(g) if x.mean()<12]; print('dark frames (mean under 12):',len(dark), dark[:40])
