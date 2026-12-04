import sys, os, json, numpy as np
from PIL import Image
G='/tmp/sess/G6/'
D='/home/user/workspace/wjae/out/work/captions-g4mhd/'
P=np.asarray(Image.open(D+'040-boss.unfold.2-0.png').convert('RGBA')).astype(int)
al=P[...,3]; solid=al>200
ys,xs=np.nonzero(solid); BX=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
ys,xs=np.nonzero(al>0); AX=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
print('panel solid box',BX,'any alpha box',AX)
frames=[f for f in range(8685,8746) if os.path.exists(G+f'cover-{f}.png')]
C={f:np.asarray(Image.open(G+f'cover-{f}.png').convert('L')) for f in frames}
print('frames with cover',len(frames),frames[0],frames[-1],'of drawn',len([f for f in range(8685,8746) if os.path.exists(G+f'frame-{f}.png')]))
for f in frames:
    ys,xs=np.nonzero(C[f]>0)
    if len(xs): print(f,'arrow x',xs.min(),xs.max(),'y',ys.min(),ys.max(),'px',len(xs))
    else: print(f,'no arrow')
M=8
def hit(dx,dy,fs,m=M):
    x0,y0,x1,y1=BX; x0+=dx-m; x1+=dx+m; y0+=dy-m; y1+=dy+m
    x0=max(0,x0); y0=max(0,y0)
    return {f:int((C[f][y0:y1,x0:x1]>0).sum()) for f in fs}
fs=frames
for name,rng,mk in [('left',range(0,-800,-1),lambda d:(d,0)),('right',range(0,800),lambda d:(d,0)),('up',range(0,-760,-1),lambda d:(0,d)),('down',range(0,250),lambda d:(0,d))]:
    got=None
    for d in rng:
        h=hit(*mk(d),fs)
        if sum(h.values())==0: got=d; break
    print('least move',name,'with the solid box and',M,'px round it clear on all',len(fs),'frames:',got)
