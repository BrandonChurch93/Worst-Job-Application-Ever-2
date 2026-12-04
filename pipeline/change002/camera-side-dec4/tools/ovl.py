import sys, math
from PIL import Image, ImageDraw
from plan9 import poly
S=1080/420
def P(x,y): return (960+(x-290)*S, 540+(y-430)*S)
im=Image.open('sd239/f008400.png').convert('RGB'); d=ImageDraw.Draw(im)
d.rectangle([P(147,334),P(223,410)],outline=(0,255,255),width=2)
d.line([P(372,300),P(372,640)],fill=(0,255,255),width=2)
cols=[(255,0,255),(0,255,0),(255,255,0),(0,160,255),(255,120,0),(255,255,255)]
for i,a in enumerate(sys.argv[2:]):
    x,y,sp,k=[float(v) for v in a.split(',')]
    pts=[P(*p) for p in poly(x,y,sp,k)]
    d.line(pts+[pts[0]],fill=cols[i%6],width=3); d.text(P(x,y),'%d,%d'%(x,y),fill=cols[i%6])
for gx in range(100,400,50):
    for gy in range(250,650,50):
        q=P(gx,gy); d.line([(q[0]-6,q[1]),(q[0]+6,q[1])],fill=(0,255,255)); d.line([(q[0],q[1]-6),(q[0],q[1]+6)],fill=(0,255,255)); d.text((q[0]+4,q[1]+4),'%d,%d'%(gx,gy),fill=(0,255,255))
im.crop((200,150,1400,1000)).save(sys.argv[1]); print(im.size)
