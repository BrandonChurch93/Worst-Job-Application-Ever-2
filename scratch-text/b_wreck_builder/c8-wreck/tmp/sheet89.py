# Sheet of cuts for the heat's fade through the walk: any file frames, the worktree now; the join's numbers where the join is drawn.
import sys, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
NEW=sys.argv[1]; OUT=sys.argv[2]; NAME=sys.argv[3]; frames=[int(v) for v in sys.argv[4].split(',')]; ZOOM=sys.argv[5]; EXTRA=sys.argv[6:]
L=lambda d,fr: np.asarray(Image.open(S+d+'/f%d.png'%fr).convert('RGB')).astype(int)
JOIN={10106:'b13',10250:'b14',10310:'b14',10370:'b14',10166:'b14',10238:'b14'}
WALK,PRESS=10070,10370
hOf=lambda f: 0.5**(max(0.0,min(1.0,max(0.0,(f-WALK)/(PRESS-WALK)))-0.12)/0.44)
def capbox(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>215)&(g>85)&(g<135)&(b<60); m[:250]=False; m[450:]=False; m[:,:380]=False; m[:,800:]=False
    rows=np.nonzero(m.sum(axis=1)>=60)[0]; m2=m[rows.min():rows.max()+1]; cols=np.nonzero(m2.sum(axis=0)>=12)[0]
    return int(cols.min()),int(rows.min()),int(cols.max()),int(rows.max())
def grow(bx,k,sh):
    m=np.zeros(sh,bool); m[max(0,bx[1]-k):bx[3]+k+1,max(0,bx[0]-k):bx[2]+k+1]=True; return m
def word(a,bx):
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; m=(sub.min(axis=2)>225); ys,xs=np.nonzero(m); return int(m.sum()), int(xs.max()-xs.min()+1)
def orange(a,bx):
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; m=(sub[...,0]>215)&(sub[...,1]>85)&(sub[...,1]<135)&(sub[...,2]<60); return int(m.sum())
rise=lambda n,j: np.clip((n[...,0]-n[...,1])-(j[...,0]-j[...,1]),0,None)
PATCH=(463,464,543,504); LOW=(400,440,760,535); EAST=(760,180,960,440); CUT=(400,180,960,535); VEIN=(480,230,760,430); WORDS=(570,89,750,108)
cut=lambda a,b: a[b[1]:b[3],b[0]:b[2]]
C1=(658.5,378.5)
def mapped(R,bx):
    c0=((bx[0]+bx[2])/2,(bx[1]+bx[3])/2); k=(bx[2]-bx[0])/173.0
    b=[int(round(v)) for v in (c0[0]+(R[0]-C1[0])*k, c0[1]+(R[1]-C1[1])*k, c0[0]+(R[2]-C1[0])*k, c0[1]+(R[3]-C1[1])*k)]
    return (max(0,b[0]),max(0,b[1]),min(960,b[2]),min(540,b[3])),k
tiles=[]; base=None
if os.path.exists(S+NEW+'/f10106.png'): base=float(cut(rise(L(NEW,10106),L('b13',10106)),PATCH).mean())
base_abs=float(np.clip(cut(L(NEW,10106)[...,0]-L(NEW,10106)[...,1],PATCH),0,None).mean()) if os.path.exists(S+NEW+'/f10106.png') else None
for f in frames:
    n=L(NEW,f); sh=n.shape[:2]; bx=capbox(n); still=f>=10237
    box,k=(CUT,1.0) if still else mapped(CUT,bx)
    low,_=(LOW,1) if still else mapped(LOW,bx); east,_=(EAST,1) if still else mapped(EAST,bx)
    red=(n[...,0]>140)&(n[...,0]>1.6*n[...,2])&~grow(bx,int(round(12*k)),sh)
    cl=int(cut(red,low).sum()); ce=int(cut(red,east).sum())
    yy,xx=np.mgrid[0:sh[0],0:sh[1]]; dist=np.hypot(np.maximum(np.maximum(bx[0]-xx,xx-bx[2]),0),np.maximum(np.maximum(bx[1]-yy,yy-bx[3]),0))
    im=Image.fromarray(n.astype('uint8')).crop(box).resize((CUT[2]-CUT[0],CUT[3]-CUT[1]),Image.LANCZOS)
    wn=word(n,bx)
    l1='File frame %d (film %d), NOW, draft: cut film x %d-%d, y %d-%d%s.'%(f,f+3284,box[0],box[2],box[1],box[3],', 1 film px = 1 px' if still else ' (lens nearer: scaled %.2f to this tile)'%(1/k))
    l2='Curve %.3f. Red count (R>140, R>1.6B, cap+12 out): low strip %s, east %s film px.'%(hOf(f),format(cl,','),format(ce,','))
    if still: l2+=' Veins past 35 px: %s.'%format(int(cut(red&(dist>35),VEIN).sum()),',')
    if f in JOIN:
        j=L(JOIN[f],f); d=np.abs(n-j).max(axis=2); e=rise(n,j); p=float(cut(e,PATCH).mean())
        capd=int((d[grow(bx,0,sh)]>0).sum()); ringd=int((d[grow(bx,10,sh)]>0).sum())-capd
        l3='Patch %.1f levels over join%s.'%(p,' = %d in 100 of 10106'%round(100*p/base) if base else '')
        if still: l3+=' Cap %d, its 10 px ring %d, words box %d film px differ from join.'%(capd,ringd,int((cut(d,WORDS)>0).sum()))
        else: l3+=' (Cap, ring and words: reckoned from 10237 on.)'
    else: l3='Join cb4be3a6 not drawn on this frame: no count against it here.'
    l3b=''
    if f in (10106,10250,10310,10370) and base_abs: l3b='Patch red-green itself, no join taken off: %.1f = %d in 100 of 10106.'%(float(np.clip(cut(n[...,0]-n[...,1],PATCH),0,None).mean()),round(100*float(np.clip(cut(n[...,0]-n[...,1],PATCH),0,None).mean())/base_abs))
    l4='Submit on this tile: %s orange film px, word %d white film px, %d wide.'%(format(orange(n,bx),','),wn[0],wn[1])
    tiles.append((im,tuple(v for v in (l1,l2,l3,l3b,l4) if v))); print(l1); print(l2); print(l3); print(l3b,l4)
if ZOOM!='-':
    f=int(ZOOM); n=L(NEW,f); Z=(400,440,680,535)
    im=Image.fromarray(n.astype('uint8')).crop(Z).resize((560,190),Image.LANCZOS)
    big=Image.new('RGB',(560,355),(18,18,20)); big.paste(im,(0,0))
    Z2=(780,300,960,380); big.paste(Image.fromarray(n.astype('uint8')).crop(Z2).resize((360,160),Image.LANCZOS),(0,193))
    tiles.append((big,('File frame %d (film %d), NOW, draft, TWICE SIZE: the bed, film x %d-%d, y %d-%d (top).'%(f,f+3284,Z[0],Z[2],Z[1],Z[3]),'Below it, TWICE SIZE: the east, film x 780-960, y 300-380 (the grey band where the stain lay).','No count on this tile: it is the same picture as the tile of this frame.','')))
heads=['WRECK sheet %s - THE HEAT FADES THROUGH THE WALK (item 13). Cuts of the worktree now, draft 960x540, NOT committed, NOT pushed.'%NAME,
 'Each tile: the low strip (film x 400-760, y 440-535) and the east (x 760-960, y 180-440) in one cut. Patch = film x 463-542, y 464-503: mean rise of (red - green) over join cb4be3a6.',
 'Join cb4be3a6 is not shown. Curve = the one curve of the heat (arena helper: 0.5 ^ (max(0, share of the walk - 0.12) / 0.44)).']+list(EXTRA)
w=CUT[2]-CUT[0]; h=CUT[3]-CUT[1]; LAB=62; top=4+12*len(heads); W=2*w+4; rows=(len(tiles)+1)//2
Sx=Image.new('RGB',(W, top+rows*(h+LAB)),(18,18,20)); dr=ImageDraw.Draw(Sx)
for i,t in enumerate(heads):
    assert dr.textlength(t,font=F(10))<W-8,(dr.textlength(t,font=F(10)),t)
    dr.text((5,2+12*i),t,font=F(10),fill=(235,235,235))
for i,(im,ls) in enumerate(tiles):
    x=(i%2)*(w+4); y=top+(i//2)*(h+LAB)
    for k_,l in enumerate(ls):
        fs=10
        while dr.textlength(l,font=F(fs))>w-6: fs-=1
        assert fs>=8,(fs,l)
        dr.text((x+3,y+1+12*k_),l,font=F(fs),fill=(255,255,0))
    Sx.paste(im,(x,y+LAB))
Sx.save(OUT); print(OUT,Sx.size,round(Sx.size[0]*Sx.size[1]/1e6,3),'MP')
