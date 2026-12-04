# usage: lostq.py TAG FRAMES... : the bright crack px right of x 760 (R over 200, R over 1.8 B) that the join has and the try has not: under a ribbon, or elsewhere
import sys
from PIL import Image
import numpy as np
T=sys.argv[1]
def dil(m,r):
    o=m.copy()
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            o|=np.roll(np.roll(m,dy,0),dx,1)
    return o
for F in sys.argv[2:]:
    J=np.asarray(Image.open(f'/tmp/p197-{F}-Jp.png').convert('RGB')).astype(int); A=np.asarray(Image.open(f'/tmp/p197-{F}-{T}.png').convert('RGB')).astype(int)
    hot=lambda g:(g[...,0]>200)&(g[...,0]>1.8*g[...,2])&(g[...,1]<190)
    hj=hot(J); ha=hot(A); hj[:,:760]=False; ha[:,:760]=False
    ch=np.abs(A-J).max(axis=2)
    # the ribbon: px not bright in the join that the try moved by over 8 levels, grown by 3 px
    rib=dil((ch>8)&~hot(J),3)
    lost=hj&~ha; gain=ha&~hj
    same=(ch==0)
    print(f"{F} {T}: join {int(hj.sum())} bright crack px right of x 760, try {int(ha.sum())} ({100*ha.sum()/hj.sum():.0f} per cent). Lost {int(lost.sum())}: under a ribbon {int((lost&rib).sum())}, elsewhere {int((lost&~rib).sum())}. Gained {int(gain.sum())}. Px right of x 760 away from the ribbons (over 3 px off): {int((~rib[:,760:]).sum())}, of them differing from the join by any level: {int(((ch>0)&~rib)[:,760:].sum())}")
