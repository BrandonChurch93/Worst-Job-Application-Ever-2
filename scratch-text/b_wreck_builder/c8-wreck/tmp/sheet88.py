# Sheet of cuts for the heat's fade: low strip and east, file frames 10106, 10250, 10310, 10370, the worktree now; the join's numbers written.
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
NEW=sys.argv[1]; OUT=sys.argv[2]; NAME=sys.argv[3]; EXTRA=sys.argv[4:]
L=lambda d,fr: np.asarray(Image.open(S+d+'/f%d.png'%fr).convert('RGB')).astype(int)
film={10106:13390,10250:13534,10310:13594,10370:13654}; JOIN={10106:'b13',10250:'b14',10310:'b14',10370:'b14'}
def capbox(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>215)&(g>85)&(g<135)&(b<60); m[:300]=False; m[430:]=False; m[:,:440]=False; m[:,780:]=False
    ys,xs=np.nonzero(m); return int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())
def grow(bx,k,sh):
    m=np.zeros(sh,bool); m[max(0,bx[1]-k):bx[3]+k+1,max(0,bx[0]-k):bx[2]+k+1]=True; return m
def word(a,bx):
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; m=(sub.min(axis=2)>225); ys,xs=np.nonzero(m); return int(m.sum()), int(xs.max()-xs.min()+1)
def orange(a,bx):
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; m=(sub[...,0]>215)&(sub[...,1]>85)&(sub[...,1]<135)&(sub[...,2]<60); return int(m.sum())
rise=lambda n,j: np.clip((n[...,0]-n[...,1])-(j[...,0]-j[...,1]),0,None)
PATCH=(463,464,543,504); LOW=(400,440,760,535); EAST=(760,180,960,440); CUT=(400,180,960,535)
cut=lambda a,b: a[b[1]:b[3],b[0]:b[2]]
frames=(10106,10250,10310,10370); tiles=[]; base=None
for f in frames:
    j=L(JOIN[f],f); n=L(NEW,f); sh=j.shape[:2]; bx=capbox(j); d=np.abs(n-j).max(axis=2); e=rise(n,j)
    p=float(cut(e,PATCH).mean())
    if base is None: base=p
    out=~grow(bx,12,sh)
    low=int(((e>8)&out)[LOW[1]:LOW[3],LOW[0]:LOW[2]].sum()); east=int((e>8)[EAST[1]:EAST[3],EAST[0]:EAST[2]].sum())
    capd=int((d[grow(bx,0,sh)]>0).sum()); ringd=int((d[grow(bx,10,sh)]>0).sum())-capd
    if f==10106:
        c0=((bx[0]+bx[2])/2,(bx[1]+bx[3])/2); k=(bx[2]-bx[0])/173.0; c1=(658.5,378.5)
        box=tuple(int(round(v)) for v in (c0[0]+(CUT[0]-c1[0])*k, c0[1]+(CUT[1]-c1[1])*k, c0[0]+(CUT[2]-c1[0])*k, c0[1]+(CUT[3]-c1[1])*k))
        box=(max(0,box[0]),max(0,box[1]),min(960,box[2]),min(540,box[3]))
    else: box=CUT
    im=Image.fromarray(n.astype('uint8')).crop(box).resize((CUT[2]-CUT[0],CUT[3]-CUT[1]),Image.LANCZOS)
    wn=word(n,bx)
    lab1='File frame %d (film %d), NOW, draft: cut film x %d-%d, y %d-%d%s.'%(f,film[f],box[0],box[2],box[1],box[3],' (the lens is nearer here: scaled to this tile)' if f==10106 else ', 1 film px = 1 px')
    lab2='Patch %.1f levels = %d in 100 of 10106. Redder than join by 8+: low strip %s film px, east %s film px.'%(p,round(100*p/base),format(low,','),format(east,','))
    lab3='Cap %d and its 10 px ring %d film px differ from join. Submit: %s orange px, word %d white px, %d wide.'%(capd,ringd,format(orange(n,bx),','),wn[0],wn[1])
    tiles.append((im,lab1,lab2,lab3)); print(lab1); print(lab2); print(lab3)
heads=['WRECK sheet %s - THE HEAT FADES THROUGH THE WALK (item 13; critic 11:25 AM, ask 3). Four cuts of the worktree now, draft 960x540, NOT committed, NOT pushed.'%NAME,
 'Each tile: the low strip (film x 400-760, y 440-535) and the east (x 760-960, y 180-440) in one cut. Patch = film x 463-542, y 464-503: mean rise of (red - green) over join cb4be3a6.',
 'Join cb4be3a6 is not shown: its numbers are the 0 of every count here (counts are px redder than the join). Low strip counts leave out the cap and 12 px round it.']+list(EXTRA)
w=CUT[2]-CUT[0]; h=CUT[3]-CUT[1]; LAB=38; top=4+12*len(heads); W=2*w+4
Sx=Image.new('RGB',(W, top+2*(h+LAB)),(18,18,20)); dr=ImageDraw.Draw(Sx)
for i,t in enumerate(heads):
    assert dr.textlength(t,font=F(10))<W-8,(dr.textlength(t,font=F(10)),t)
    dr.text((5,2+12*i),t,font=F(10),fill=(235,235,235))
for i,(im,l1,l2,l3) in enumerate(tiles):
    x=(i%2)*(w+4); y=top+(i//2)*(h+LAB)
    for k,l in enumerate((l1,l2,l3)):
        fs=10
        while dr.textlength(l,font=F(fs))>w-6: fs-=1
        assert fs>=8,(fs,l)
        dr.text((x+3,y+1+12*k),l,font=F(fs),fill=(255,255,0))
    Sx.paste(im,(x,y+LAB))
Sx.save(OUT); print(OUT,Sx.size,round(Sx.size[0]*Sx.size[1]/1e6,3),'MP')
