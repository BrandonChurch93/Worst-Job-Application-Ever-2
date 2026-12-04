# Sheets 83i / 83j: one frame of the walk WHOLE at 960, the join cb4be3a6 above, the worktree now below.
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
f=int(sys.argv[1]); NEW=sys.argv[2]; OUT=sys.argv[3]; NAME=sys.argv[4]; EXTRA=sys.argv[5:]
L=lambda d,fr: np.asarray(Image.open(S+d+'/f%d.png'%fr).convert('RGB')).astype(int)
film={10106:13390,10250:13534,10310:13594,10370:13654}
j=L('b14',f); n=L(NEW,f); sh=j.shape[:2]; d=np.abs(j-n).max(axis=2)
def capbox(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>215)&(g>85)&(g<135)&(b<60); m[:300]=False; m[430:]=False; m[:,:440]=False; m[:,780:]=False
    ys,xs=np.nonzero(m); return int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())
def grow(bx,k):
    m=np.zeros(sh,bool); m[max(0,bx[1]-k):bx[3]+k+1,max(0,bx[0]-k):bx[2]+k+1]=True; return m
def word(a,bx):
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; m=(sub.min(axis=2)>225); ys,xs=np.nonzero(m); return int(m.sum()), int(xs.max()-xs.min()+1)
def orange(a,bx):
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; m=(sub[...,0]>215)&(sub[...,1]>85)&(sub[...,1]<135)&(sub[...,2]<60); return int(m.sum()), tuple(int(v) for v in sub[m].mean(axis=0).round())
bx=capbox(j); inb=grow(bx,0); ring=grow(bx,10)&~inb; wb=grow((570,89,750,108),0)
lum=j.sum(axis=2); sat=j.max(axis=2)-j.min(axis=2); fig=grow((455,285,565,400),0)&(((lum<75)|(lum>690))&(sat<25))
cnt=lambda x: int(((x[...,0]>140)&(x[...,0]>1.6*x[...,2])).sum())
hot=lambda x: int(((x[...,0]>170)&(x[...,0]>1.5*x[...,2])).sum())
bed=(400,440,700,530); east=(760,200,900,300)
mean=lambda a,b: a[b[1]:b[3],b[0]:b[2]].mean()
def pale(a,b):
    s=a[b[1]:b[3],b[0]:b[2]]; return (s.mean(axis=2)>150)&((s.max(axis=2)-s.min(axis=2))<40)
com=~pale(j,bed)&~pale(n,bed)
jb=j[bed[1]:bed[3],bed[0]:bed[2]][com].mean(); nb=n[bed[1]:bed[3],bed[0]:bed[2]][com].mean()
near=grow(bx,40)&~grow(bx,30)
heads=[
 'WRECK sheet %s - HEAT OF THE WALK AS LIGHT (item 13; critic 11:25 asks 1, 2; Builder 11:44). File frame %d (film %d), WHOLE 960x540, draft, 1 film px = 1 px.'%(NAME,f,film[f]),
 'TOP: join cb4be3a6. BOTTOM: wreck worktree now (scratch/j15-item13 on that join), NOT committed, NOT pushed. No smoke of mine (switch off). Nothing is drawn on the pictures.',
 'MEASURED against the join, film px that differ: cap %d, its 10 px ring %d, within 30 px of the cap %d, words box %d (over 1 level %d), figure %d. From 30 to 40 px off: %d over 8 levels.'%(int((d[inb]>0).sum()),int((d[ring]>0).sum()),int((d[grow(bx,30)]>0).sum()),int((d[wb]>0).sum()),int((d[wb]>1).sum()),int((d[fig]>0).sum()),int((d[near]>8).sum())),
 'LOWER BED (film x 400-700, y 440-530), mean of three channels: now %.1f, join %.1f; on px pale floor in neither picture: now %.1f, join %.1f. Red over 170 there: now %s px, join %s.'%(mean(n,bed),mean(j,bed),nb,jb,format(hot(n[bed[1]:bed[3],bed[0]:bed[2]]),','),format(hot(j[bed[1]:bed[3],bed[0]:bed[2]]),',')),
 'EAST SCORCH (film x 760-900, y 200-300): mean now %.1f, join %.1f; red over 170: now %s px, join %s. Builder count (whole frame): now %s, join %s (no bar).'%(mean(n,east),mean(j,east),format(hot(n[east[1]:east[3],east[0]:east[2]]),','),format(hot(j[east[1]:east[3],east[0]:east[2]]),','),format(cnt(n),','),format(cnt(j),','))]+EXTRA
wn=word(n,bx); wj=word(j,bx); on=orange(n,bx); oj=orange(j,bx)
labs=['JOIN cb4be3a6, file frame %d, whole, draft. Submit: cap film x %d-%d, y %d-%d; orange px %d, mean %s; word %d white px, %d wide: whole, single.'%((f,bx[0],bx[2],bx[1],bx[3])+(oj[0],str(oj[1]),wj[0],wj[1])),
      'NOW, file frame %d (film %d), whole, draft. Submit: orange px %d, mean %s; word %d white px, %d wide: whole, single; 0 film px differ on it.'%(f,film[f],on[0],str(on[1]),wn[0],wn[1])]
W=960; H=540; LAB=15; top=4+12*len(heads)
Sx=Image.new('RGB',(W, top+2*(H+LAB)),(18,18,20)); dr=ImageDraw.Draw(Sx)
for i,h in enumerate(heads):
    assert dr.textlength(h,font=F(10))<W-8,(dr.textlength(h,font=F(10)),h)
    dr.text((5,2+12*i),h,font=F(10),fill=(235,235,235))
for i,(im,lab) in enumerate(((j,labs[0]),(n,labs[1]))):
    y=top+i*(H+LAB)
    assert dr.textlength(lab,font=F(10))<W-8,(dr.textlength(lab,font=F(10)),lab)
    dr.text((5,y+1),lab,font=F(10),fill=(255,255,0)); Sx.paste(Image.fromarray(im.astype('uint8')),(0,y+LAB))
Sx.save(OUT); print(OUT,Sx.size,round(Sx.size[0]*Sx.size[1]/1e6,3),'MP')
for h in heads+labs: print(h)
