import sys; sys.path.insert(0,'/tmp')
from sheet4lib import sheet, D, font
from PIL import Image, ImageDraw
import numpy as np, os
os.chdir('/home/user/workspace/wjae')
REF='references/approved-002/boss-arena.png'
# 5a: pillar beside the approved cut, both rooms
sheet('/tmp/c8s-arena-sheet5a.png','ARENA sheet 5a. Pillars beside the approved cut: DAY ROOM turning (8252) and DARK ROOM (9055, 9190). Brushed metal kept, no brown, no grain.',
 [(REF,'references/approved-002/boss-arena.png, cut',(400,190,756,390)),(8252,'8252, day room turning, row "slam", cut',(0,0,860,484)),(9055,'9055, dark room, row "among-hits", cut',(760,420,1260,701)),(9190,'9190, dark room, row "change-wide", cut',(380,430,780,655))],cols=4,tw=375,th=211)
# 5b: bar
fs=[9503,9556,9055,8258,9190,9587]
sheet('/tmp/c8s-arena-sheet5b.png','ARENA sheet 5b, DARK ROOM (8258: day room turning). The health bar and its word on the six frames named, cut x 510 to 1410, y 0 to 180, not scaled down.',
 [(f,'%d'%f,(510,0,1410,180)) for f in fs],cols=2,tw=700,th=140)
# 5c: slam jets and 9174..9250
sheet('/tmp/c8s-arena-sheet5c.png','ARENA sheet 5c. Slam jets (one large 8241, two smaller 8243 and 8246; day room turning) and DARK ROOM 9174 to 9250 after the fire front.',
 [(8246,'8246 row "slam", day room turning',None),(8252,'8252',None),(8258,'8258',None),(9174,'9174 row "change-wide", dark room',None),(9200,'9200',None),(9250,'9250',None)],cols=3,tw=500,th=281)
# 5d: foot frames
sheet('/tmp/c8s-arena-sheet5d.png','ARENA sheet 5d. The foot frames 8034, 8540, 8600, 8684 (day room turning; the lava is still low here). A faded pillar takes its foot, a faded pane its rail.',
 [(8034,'8034',None),(8540,'8540',None),(8600,'8600',None),(8684,'8684',None)],cols=2,tw=700,th=394)
# strip lava
fl=[f for f in [9174,9190,9200,9212,9225,9238,9244,9250] if os.path.exists(D%f)]
sheet('/tmp/c8s-arena-strip-lava5.png','ARENA strip LAVA 5, DARK ROOM. Film frames 9174 to 9250, row "change-wide", same cut (x 560 to 1200, y 500 to 860), tiles 375 px wide.',
 [(f,'%d'%f,(560,500,1200,860)) for f in fl],cols=4,tw=375,th=211)
# measure the bar's metal ring as drawn (ARENA.bar set in by 9 px, where the plate's own edge is) minus the track grown by 2 px
def hot(f):
    a=np.asarray(Image.open(D%f).convert('RGB')).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    h=(r>1.6*b)&(r>140)
    band=np.zeros(h.shape,bool); band[77:127,601:1323]=True; band[80:124,610:1314]=False
    med=np.median(a[band],axis=0)
    off=(np.abs(a-med).max(axis=2)>45)&band
    return int((h&band).sum()), int(off.sum()), int(band.sum()), tuple(int(v) for v in med)
allf=[f for f in sorted(set(fs+[8246,8252,9174,9200,9225,9250,8034,8540,8600,8684]+fl)) if os.path.exists(D%f)]
tot=0; toto=0
for f in allf:
    hb,ob,nb,med=hot(f); tot+=hb; toto+=ob
    print('BAR',f,"on the bar's metal ring (%d px, median colour %s): orange px %d, px more than 45 off the median %d"%(nb,med,hb,ob))
print('BAR TOTAL over',len(allf),'frames: orange',tot,'off the median',toto)
