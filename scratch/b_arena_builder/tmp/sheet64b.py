from PIL import Image, ImageDraw
import numpy as np, sys
sys.path.insert(0,'/tmp')
from sheet4lib import font
o=lambda p: Image.open(p).convert('RGB')
W=1320; LB=16; HEAD=40
s=Image.new('RGB',(W,HEAD+2*(LB+200)),(16,16,18)); d=ImageDraw.Draw(s)
def tx(y,t,c):
    assert d.textlength(t,font=font(12))<=W-12,(t,d.textlength(t,font=font(12)))
    d.text((6,y),t,font=font(12),fill=c)
def lab(x,y,w,t,c=(140,255,140)):
    assert d.textlength(t,font=font(10))<=w-8,(t,d.textlength(t,font=font(10)),w)
    d.rectangle((x,y,x+w,y+LB),fill=(0,0,0)); d.text((x+4,y+1),t,font=font(10),fill=c)
tx(4,'ARENA sheet 64b: the orange behind the grey machine parts at 9180, 9250, 9400. DARK ROOM. REAL size. Draft tier. Working tree, NOT PUSHED, NOT COMMITTED.',(240,240,240))
tx(22,'Top: working tree (button keep on through the fight). Bottom: the same frame with all six of my lava and fire layers hidden. Scratch join: wreck 1830147b, camera-arrowat fb655c61.',(255,170,150))
boxes={9180:(0,575,440,775),9250:(60,700,500,900),9400:(1440,570,1880,770)}
for i,(f,b) in enumerate(boxes.items()):
    a=o('/tmp/s197-%d-q4.png'%f); c=o('/tmp/s197-%d-p6off.png'%f)
    A=np.asarray(a.crop(b)).astype(int); C=np.asarray(c.crop(b)).astype(int)
    m=(C[...,0]>150)&(C[...,1]>50)&(C[...,1]<170)&(C[...,2]<90)&(C[...,0]>1.5*C[...,1])
    dd=np.abs(A-C).max(2); n=int((m&(dd>6)).sum())
    yel=lambda X:int(((X[...,0]>230)&(X[...,1]>170)&(X[...,2]<120)).sum())
    print(f,'orange',int(m.sum()),'changed',n,'most',int(dd[m].max()),'yellow working',yel(A),'yellow hidden',yel(C))
    x=i*440
    lab(x,HEAD,440,'%d working: orange px changed by mine (over 6 levels): %d of %d'%(f,n,int(m.sum())),(140,255,140) if n==0 else (255,120,120)); s.paste(a.crop(b),(x,HEAD+LB))
    lab(x,HEAD+LB+200,440,'%d all mine hidden: yellow px %d (working: %d)'%(f,yel(C),yel(A)),(255,220,120)); s.paste(c.crop(b),(x,HEAD+2*LB+200))
out='/tmp/c8s-arena-sheet64b-cap.png'; s.save(out,optimize=True); print(out,s.size,s.size[0]*s.size[1]/1e6)
