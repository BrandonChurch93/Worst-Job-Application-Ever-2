import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AT/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/'
ID='THE COUNT-UP inside the longer drag, TRIAL, third make, LENS B. Draft tier, UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off). Length 72 a figure of this tree only.'
F=sys.argv[1]
P=lambda d,f:K+d+'/frame-%06d-hd-draft.png'%f
C=eval(open('/home/user/workspace/scratch/AT/caps.py').read())
from PIL import Image
def crop(d,f,box,key):
    p='/tmp/at_%s.png'%key
    Image.open(P(d,f)).crop(box).resize((1920,1080),Image.LANCZOS).save(p); return (p,key)
def two(n,name,a,b):
    q.row('sheetAT-%d.png'%n,[(a[0],a[1],C[a[1]]),(b[0],b[1],C[b[1]])],960,540,1,[('AT-%d. %s. %s'%(n,name,ID),W),(F,OR)],1)
L=(410,40,1370,580)
two(1,'THE SLATS COME APART',(P('at1',2832),'2832'),(P('at1',2868),'2868'))
two(2,'THE SLATS COME APART',(P('at1',2894),'2894'),(P('at1',2912),'2912'))
two(3,'THE SLATS, NEAR',crop('at1',2868,(400,540,1360,1080),'f2868'),crop('at1',2894,(373,540,1333,1080),'f2894'))
two(4,'THE ARMS LEAVE',crop('at1',2899,L,'2899'),crop('at1',2900,L,'2900'))
two(5,'THE ARMS LEAVE',crop('at1',2901,L,'2901'),crop('at1',2902,L,'2902'))
two(6,'THE ARMS GONE, THE LAST PIECE',crop('at1',2903,L,'2903'),crop('at1',2906,L,'2906'))
B1=(480,135,1440,675); B2=(480,60,1440,600)
two(7,'THE LIGHT CLIMBS HIM, blow 2',crop('at0',2832,B1,'off2832'),crop('at1',2832,B1,'on2832'))
two(8,'THE LIGHT CLIMBS HIM, blow 3',crop('at0',2868,B2,'off2868'),crop('at1',2868,B2,'on2868'))
two(9,'THE SLIP AND ONE SKIN',crop('at1',2835,(400,130,1360,670),'2835'),crop('at1',2872,(480,40,1440,580),'2872'))
