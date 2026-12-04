# gain.py ON OFF: the heat alone = ON less OFF on one tree, frame by frame: red px gained, and by cells of 80 x 60 the gain in red px and in level; which cells rise.
import sys, os
import numpy as np
from PIL import Image
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'; ON,OFF=sys.argv[1],sys.argv[2]
fr=[f for f in range(10100,10381) if os.path.exists(S+ON+'/f%d.png'%f) and os.path.exists(S+OFF+'/f%d.png'%f)]
L=lambda d,f: np.asarray(Image.open(S+d+'/f%d.png'%f).convert('RGB')).astype(int)
red=lambda a:(a[...,0]>140)&(a[...,0]>1.6*a[...,2])
G={}; LV={}
for f in fr:
    a,o=L(ON,f),L(OFF,f); g=red(a).astype(int)-red(o).astype(int); lv=(a[...,0]-a[...,2])-(o[...,0]-o[...,2])
    G[f]=g; LV[f]=lv
    print(f,'red px ON',int(red(a).sum()),'OFF',int(red(o).sum()),'gain',int(g.sum()),'| sum of (R-B) gained /1000:',round(lv.sum()/1000,1))
walk=[f for f in fr if f>=10230]
for i in range(len(walk)-1):
    f0,f1=walk[i],walk[i+1]; ups=[]
    for y in range(0,540,60):
        for x in range(0,960,80):
            g0,g1=int(G[f0][y:y+60,x:x+80].sum()),int(G[f1][y:y+60,x:x+80].sum()); l0,l1=LV[f0][y:y+60,x:x+80].mean(),LV[f1][y:y+60,x:x+80].mean()
            if g1>g0+5 or l1>l0+0.5: ups.append((x,y,'px %d>%d'%(g0,g1),'level %.1f>%.1f'%(l0,l1)))
    print(f0,'to',f1,'cells of 80x60 where the gain rises (over 5 px or half a level):',ups if ups else 'NONE')
