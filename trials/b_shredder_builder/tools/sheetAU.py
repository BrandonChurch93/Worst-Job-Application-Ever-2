import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
from PIL import Image
q.h.OUT='/home/user/workspace/scratch/AU/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/'
ID='THE LONGER DRAG AND THE PASS, TRIAL, fourth make, LENS B, every frame 2798 to 2935 drawn. Draft tier (2 samples), UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off). Not for tonight\'s join. Length 72 a figure of this tree only.'
F=sys.argv[1]
P=lambda f:K+'pass1/frame-%06d-hd-draft.png'%f
def beat(f):
    if f<2800: return 'blow 1'
    if f<2806: return 'after blow 1'
    if f<=2824: return 'teeth 1 (2806 to 2824)'
    if f<2831: return 'held'
    if f<=2833: return 'BLOW 2 (2831, 2832), flare'
    if f<=2843: return 'flare dies'
    if f<=2862: return 'teeth 2 (2838 to 2862)'
    if f<2867: return 'held'
    if f<=2869: return 'BLOW 3 (2867, 2868), flare'
    if f<=2879: return 'flare dies; teeth 3 from 2874'
    if f<=2892: return 'teeth 3 (2874 to 2892)'
    if f<2899: return 'caught'
    if f<=2903: return 'the arms leave'
    if f<2907: return 'the pass; message 2906'
    if f<=2927: return 'the pass; the lens travels: draft doubles fixed things'
    return 'the pass ends; tray view'
fr=list(range(2798,2936,4))
n=0
for i in range(0,len(fr),6):
    n+=1
    cells=[(P(f),str(f),beat(f)) for f in fr[i:i+6]]
    q.row('sheetAU-%d.png'%n,cells,520,292,3,[('AU-%d. EVERY FOURTH FRAME, %d to %d. %s'%(n,fr[i],fr[min(i+5,len(fr)-1)],ID),W),(F,OR)],1)
def big(n,f,box,cap):
    p='/tmp/au_%d.png'%f
    Image.open(P(f)).crop(box).save(p)
    w=box[2]-box[0]; h=box[3]-box[1]
    q.row('sheetAU-%d.png'%n,[(p,'%d at 1920 scale (a crop, 1 px for 1 px)'%f,cap)],w,h,1,[('AU-%d. MENDS 1 TO 3 AT 1920 SCALE. %s'%(n,ID),W),(F,OR)],2)
C=eval(open('/home/user/workspace/scratch/AU/caps.py').read())
big(n+1,2832,C['box2832'],C['2832'])
big(n+2,2835,C['box2835'],C['2835'])
