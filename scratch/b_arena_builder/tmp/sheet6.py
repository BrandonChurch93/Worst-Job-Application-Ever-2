import sys; sys.path.insert(0,'/tmp')
from sheet4lib import sheet, D, font
from PIL import Image
import numpy as np, os
os.chdir('/home/user/workspace/wjae')
J=(580,110,1140,610)
sheet('/tmp/c8s-arena-sheet6a.png','ARENA sheet 6a. Slam jets at real size (not scaled), film view, row "slam", day room turning dark. Cut x 580 to 1140, y 110 to 610.',
 [(f,'%d'%f,J) for f in (8246,8252,8258)],cols=3,tw=560,th=500)
L=(560,500,1200,860)
sheet('/tmp/c8s-arena-sheet6c.png','ARENA sheet 6c, DARK ROOM. Lava under the boss at real size (not scaled), row "change-wide". Cut x 560 to 1200, y 500 to 860.',
 [(f,'%d'%f,L) for f in (9174,9200,9225,9250)],cols=2,tw=640,th=360)
sheet('/tmp/c8s-arena-sheet6d.png','ARENA sheet 6d, DARK ROOM. The high wide view, row "change-wide", whole frames at a third: pillars against the lava and the boss.',
 [(f,'%d'%f,None) for f in (9174,9200,9250)],cols=3,tw=640,th=360)
sheet('/tmp/c8s-arena-sheet6e.png','ARENA sheet 6e. The health bar at real size: 8034 day room, 9190 and 9503 DARK ROOM. Cut x 510 to 1410, y 0 to 180.',
 [(f,'%d'%f,(510,0,1410,180)) for f in (8034,9190,9503)],cols=1,tw=900,th=180)
def lum(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
for f in (8034,8246,8252,8258,9055,9174,9190,9200,9225,9250,9503):
    if not os.path.exists(D%f): continue
    a=np.asarray(Image.open(D%f).convert('RGB')).astype(float)
    print('FILL',f,a[95:108,630:660].reshape(-1,3).mean(axis=0).astype(int).tolist())
for f in (9174,9200,9250):
    a=np.asarray(Image.open(D%f).convert('RGB')).astype(float)[150:1000]
    l=lum(a); sat=a.max(axis=2)-a.min(axis=2)
    grey=sat<28; hot=(a[...,0]>1.5*a[...,2]+20)&(a[...,0]>120)
    print('WIDE',f,'grey px (pillars, slabs, wreck; R, G, B within 28): n %d, luma p99 %.0f, p99.9 %.0f, max %.0f | hot px (lava, fire, boss core): n %d, luma median %.0f, p90 %.0f, p99 %.0f'%(grey.sum(),np.percentile(l[grey],99),np.percentile(l[grey],99.9),l[grey].max(),hot.sum(),np.median(l[hot]),np.percentile(l[hot],90),np.percentile(l[hot],99)))
