from PIL import Image, ImageDraw
import numpy as np, sys
from scipy import ndimage
sys.path.insert(0,'/tmp')
from sheet import font
res={}; fig={}
for nm,p in [('before','/tmp/before/t6-above.png'),('after','out/work/finish-shots/pose-power-above.png')]:
    im=np.asarray(Image.open(p).convert('RGB')).astype(int)
    R,G,B=im[...,0],im[...,1],im[...,2]
    for thr in (100,55):
        m=(R>225)&(G>150)&((R-B)>thr)
        m[:, :560]=False; m[:60,:]=False
        lab,n=ndimage.label(m)
        top=min(sl[0].start for i,sl in enumerate(ndimage.find_objects(lab)) if (lab[sl]==i+1).sum()>3000)
        print(nm,'thr',thr,'top row',top,'height',911-top,'px, page px',(911-top)/4)
        res[(nm,thr)]=911-top
    dark=(im.sum(axis=2)<120); dark[:, :800]=False; dark[:,1500:]=False; dark[:200,:]=False
    rows=np.where(dark.sum(axis=1)>3)[0]; fig[nm]=911-rows[0]; print(nm,'figure top row',rows[0],'height',911-rows[0])
ref=Image.open('references/approved-002/finish-poses.png').convert('RGB'); k=ref.width/1036
w,h=398,332
t=[ref.crop((int(25*k),int(165*k),int(355*k),int(440*k))).resize((w,h)),
   Image.open('/tmp/before/t6-above.png').convert('RGB').crop((312,0,1608,1080)).resize((w,h)),
   Image.open('out/work/finish-shots/pose-power-above.png').convert('RGB').crop((312,0,1608,1080)).resize((w,h)),
   None,
   Image.open('/tmp/before/t6-side.png').convert('RGB').crop((596,240,1364,880)).resize((w,h)),
   Image.open('out/work/finish-shots/pose-power.png').convert('RGB').crop((596,240,1364,880)).resize((w,h))]
labs=['the pose sheet','BEFORE (b9160159): flame tip %d px (solid %d), figure %d'%(res[('before',55)],res[('before',100)],fig['before']),'AFTER: tallest flame tip %d px (solid %d), figure %d'%(res[('after',55)],res[('after',100)],fig['after']),'','side view BEFORE','side view AFTER']
W=3*w+4; H=24+2*h+2
sh=Image.new('RGB',(W,H),(11,11,12)); d=ImageDraw.Draw(sh)
d.text((6,3),'The power-up: sheet | film view before | film view after; below, the view at a right angle to the figure. Heights over the feet line, px at 1920 by 1080 in this view',fill=(240,240,240),font=font(13))
for i,ti in enumerate(t):
    if ti is None: continue
    x=(i%3)*(w+2); y=24+(i//3)*(h+2); sh.paste(ti,(x,y))
    d.rectangle((x,y,x+6.3*len(labs[i])+8,y+15),fill=(11,11,12)); d.text((x+3,y+1),labs[i],fill=(255,255,255),font=font(11))
assert W*H<1150000
sh.save('pipeline/change002/proof/finish/report-t6-power.png'); print(W,H)
