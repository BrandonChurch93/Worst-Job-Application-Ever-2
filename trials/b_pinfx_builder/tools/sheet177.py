# DRAFT sheet of the stand: 6906, 6914, 6918, cut ON over OFF, one tree. usage: sheet177.py ONNAME OFFNAME out.png
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
on_n,off_n,out=sys.argv[1:4]
F=[('6906',1118,585,210,(808,135)),('6914',958,547,222,(648,60)),('6918',962,541,180,(690,131))]
CW,CH=620,470; TW,TH=480,364
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
s=Image.new('RGB',(3*TW,2*TH+8),(20,20,24)); dr=ImageDraw.Draw(s)
rows=[]
for i,(f,bx,by,br,(x0,y0)) in enumerate(F):
    on=Image.open('clean/out/work/pinfx/%s/%s.png'%(on_n,f)).convert('RGB'); off=Image.open('clean/out/work/pinfx/%s/%s.png'%(off_n,f)).convert('RGB')
    A=np.asarray(on,int); B=np.asarray(off,int); d=A-B; m=np.abs(d).max(2)
    ys,xs=np.mgrid[0:1080,0:1920]; rr=np.hypot(xs-bx,ys-by)/br
    fire=(m>30)&(A[...,0]>120)&(A[...,0]-A[...,2]>50)&(rr<3.0); fire=nd.binary_opening(fire,iterations=1)
    body=nd.binary_dilation(nd.binary_opening(fire,iterations=4),iterations=12)
    P=A[body&fire].astype(float); r,g,b=P[:,0],P[:,1],P[:,2]
    pale=(r>240)&(g>215)&(b>120); red=(r>150)&(g<95)&(b<50)
    face=(rr<0.6)&(B@np.array([0.2126,0.7152,0.0722])>180); ch=int(((m>6)&face).sum()); nf=int(face.sum())
    rows.append((f,len(P),100*pale.mean(),100*red.mean(),ch,nf))
    a=on.crop((x0,y0,x0+CW,y0+CH)).resize((TW,TH),Image.LANCZOS); o=off.crop((x0,y0,x0+CW,y0+CH)).resize((TW,TH),Image.LANCZOS)
    if f=='6914':
        # the dip: the first tongue's top, the saddle, the rim
        lab,n=nd.label(fire); sz=nd.sum(fire,lab,range(1,n+1)); big=lab==(1+int(np.argmax(sz)))
        def top(xa,xb):
            sub=big[:,xa:xb]; yy,xx=np.nonzero(sub); ty=yy.min(); tx=xa+int(np.median(xx[yy==ty])); return tx,ty
        fx,fy=top(780,930); sx,sy=top(930,1040)
        rim=lambda x: by-np.sqrt(max(br*br-(x-bx)**2,0))
        h1=rim(fx)-fy; h2=rim(sx)-sy
        da=ImageDraw.Draw(a); k=TW/CW
        for (x,y,lab_,col) in ((fx,fy,'first tongue top: %d px over the rim'%h1,(120,255,120)),(sx,sy,'flame between the two tall ones, its top: %d px over the rim = %.2f of the first'%(h2,h2/h1),(120,220,255)),(sx,rim(sx),'rim under it',(255,255,255))):
            yy=(y-y0)*k; da.line([(0,yy),(TW,yy)],fill=col,width=1); da.text((4,yy-11 if yy>14 else yy+2),lab_,fill=col)
        dip=(h1,h2)
    s.paste(a,(i*TW,0)); s.paste(o,(i*TW,TH+8))
    dr.text((i*TW+4,TH-13),'%s ON'%f,fill=(255,255,255)); dr.text((i*TW+4,2*TH+8-13),'%s OFF'%f,fill=(255,255,255))
head=Image.new('RGB',(3*TW,58),(20,20,24)); dh=ImageDraw.Draw(head)
dh.text((6,3),'STAND, patch 177 second trial, DRAFT tier (2 samples of the blur), drawn at 1920x1080, each cut 620x470 film px shown at 0.77: PLACEMENT ONLY, the look is judged at FINAL.  Film frames 6906 | 6914 | 6918 (numbers of join cb4be3a6)',fill=(255,255,255))
dh.text((6,17),'ONE TREE: `clean` = fc6145c7 + my four files, scratch, nothing committed. Top row ON, bottom row OFF = the same tree with my three meshes hidden. The gold shards are the pinball helper\'s hit pieces as committed there.   drawn '+t,fill=(255,220,150))
dh.text((6,31),'MEASURED on these drafts (critic\'s counters): '+'   '.join('%s: fire px %d, pale %.1f, deep red %.1f in 100, arrow face px changed >6: %d of %d'%r_ for r_ in rows),fill=(200,255,200))
dh.text((6,45),'Dip on 6914: first tongue %d px over the rim, the flame between %d px = %.2f of it (lines on the tile). THE LIGHT of the fire on the arrow is still missing (second lamp is the pinball helper\'s, trial).'%(dip[0],dip[1],dip[1]/dip[0]),fill=(255,150,150))
full=Image.new('RGB',(3*TW,58+2*TH+8),(20,20,24)); full.paste(head,(0,0)); full.paste(s,(0,58)); full.save(out)
print(out,full.size,'%.3f MP'%(full.size[0]*full.size[1]/1e6)); 
for r_ in rows: print('%s: fire px %d, pale %.1f, deep red %.1f in 100, arrow face px changed >6: %d of %d'%r_)
print('dip',dip, dip[1]/dip[0])
