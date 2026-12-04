import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage as nd
W,H,L=700,500,24
x0,y0=850,400
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
draft=Image.open(sys.argv[1]).convert('RGB'); assert draft.size==(960,540)
fin=Image.open(sys.argv[2]).convert('RGB'); assert fin.size==(1920,1080)
up=draft.resize((1920,1080),Image.BICUBIC)
rows=[(up,(x0,y0),'Film frame 10250 from above. MY DRAFT (local trial, not committed). DRAFT setting, shown at 2 times.'),
      (fin,(x0,y0),'The same state at the FINAL setting, real size (film px). Local trial, not committed.'),
      (Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/finish-button-left.png').convert('RGB'),(850,320),'His approved picture of the button left behind, real size (not a film frame).')]
out=Image.new('RGB',(W,len(rows)*(H+L)),(20,20,20)); d=ImageDraw.Draw(out)
for i,(im,(x,y),t) in enumerate(rows):
    cut=im.crop((x,y,x+W,y+H)); out.paste(cut,(0,i*(H+L)+L)); d.text((6,i*(H+L)+3),t,fill=(235,235,235),font=font)
    a=np.asarray(cut).astype(float); R,G,B=a[...,0],a[...,1],a[...,2]
    org=(R>180)&(G>60)&(G<170)&(B<90)
    lab,n=nd.label(org); sz=nd.sum(org,lab,range(1,n+1)); k=sz.argmax()+1; ys,xs=np.where(lab==k)
    bx=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())); face=np.median(a[lab==k],0).round(0)
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; white=((sub.min(2)>215)).sum(); wl,wn=nd.label(sub.min(2)>215)
    rest=np.sort(sz)[::-1][1:]
    print(i,'button face',face,'box',bx,'white px of the word',int(white),'in',wn,'pieces; orange outside the button',int(rest.sum()),'px in',len(rest),'pieces, largest',int(rest.max()) if len(rest) else 0, '; of 10 px or more:', int((rest>=10).sum()), '; brightest px on the face', int(a[lab==k].max()))
    # longest unbroken glowing stretch outside the button
    if len(rest):
        best=0
        for j in range(1,n+1):
            if j==k: continue
            yy,xx=np.where(lab==j); best=max(best,int(np.hypot(xx.max()-xx.min(),yy.max()-yy.min()))+1)
        print('   longest orange piece outside the button, end to end:',best,'px of the tile')
out.save(sys.argv[3]); print(out.size, out.size[0]*out.size[1]/1e6,'MP')
for nm,im in (('draft',draft),('FINAL',fin)):
    L2=np.asarray(im).astype(float); print(nm,'frame mean (plain)',L2.mean().round(1),'luma',(L2@[0.299,0.587,0.114]).mean().round(1))
