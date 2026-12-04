import sys
sys.path.insert(0,'/home/user/workspace/scratch')
import sheetQ as q
q.h.OUT='/home/user/workspace/scratch/AS/'
W=(220,220,220); OR=(255,170,60)
K='/home/user/workspace/scratch/keep/'
ID='THE COUNT-UP inside the longer drag, TRIAL, second make. Draft tier, UNCOMMITTED, tree c73385a2 over join cb4be3a6; local commit 928bf136 (CINE off). Length 72 a figure of this tree only.'
F=sys.argv[1]
P=lambda d,f:K+d+'/frame-%06d-hd-draft.png'%f
C=eval(open('/home/user/workspace/scratch/AS/caps.py').read())
def two(n,name,a,b):
    q.row('sheetAS-%d.png'%n,[(a[0],a[1],C[a[1]]),(b[0],b[1],C[b[1]])],960,540,1,[('AS-%d. %s. %s'%(n,name,ID),W),(F,OR)],1)
from PIL import Image
for f in (2897,2901):
    Image.open(K+'count4b/frame-%06d-hd-draft.png'%f).crop((480,140,1440,680)).resize((1920,1080),Image.LANCZOS).save('/tmp/crop%d.png'%f)
two(1,'THE CHOICE OF THE LENS, blow 1',(P('count5A',2800),'2800 A'),(P('count5B',2800),'2800 B'))
two(2,'THE CHOICE OF THE LENS, blow 2',(P('count5A',2832),'2832 A'),(P('count5B',2832),'2832 B'))
two(3,'THE CHOICE OF THE LENS, blow 3',(P('count5A',2868),'2868 A'),(P('count5B',2868),'2868 B'))
two(4,'THE CHOICE OF THE LENS, caught',(P('count5A',2894),'2894 A'),(P('count5B',2894),'2894 B'))
two(5,'ASK 6, THE ARMS LEAVE',('/tmp/crop2897.png','2897'),('/tmp/crop2901.png','2901'))
two(6,'THE PASS AFTER THE DRAG',(P('count4',2906),'2906'),(P('count4',2912),'2912'))
