# Sheets 87a/87b/87c: THE FLOOR TRIAL (the Builder 2:33 PM and 2:47 PM MT, December 2): two tiles WHOLE at 960 per sheet: the floor tree and, beside 10250 and 10370, the JOIN's own tile.
# args: NEWDIR OUT NAME TILES(e.g. 10250:new,10250:join) TREE-LINE [EXTRA...]
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
NEW=sys.argv[1]; OUT=sys.argv[2]; NAME=sys.argv[3]; TILES=[(int(t.split(':')[0]),t.split(':')[1]) for t in sys.argv[4].split(',')]; TREE=sys.argv[5]; EXTRA=sys.argv[6:]
L=lambda d,fr: np.asarray(Image.open(S+d+'/f%d.png'%fr).convert('RGB')).astype(int)
JD=lambda fr: 'b13' if fr==10106 else 'b14'
film={10106:13390,10250:13534,10310:13594,10370:13654}
ALL=[10250,10310,10370]
sh=(540,960)
def capbox(a):
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>215)&(g>85)&(g<135)&(b<60); m[:300]=False; m[430:]=False; m[:,:440]=False; m[:,780:]=False
    rows=np.nonzero(m.sum(axis=1)>=60)[0]; cols=np.nonzero(m[rows.min():rows.max()+1].sum(axis=0)>=8)[0]
    return int(cols.min()),int(rows.min()),int(cols.max()),int(rows.max())
def grow(bx,k):
    m=np.zeros(sh,bool); m[max(0,bx[1]-k):bx[3]+k+1,max(0,bx[0]-k):bx[2]+k+1]=True; return m
def word(a,bx):
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; m=(sub.min(axis=2)>225); ys,xs=np.nonzero(m)
    cols=m.any(axis=0); runs=int((np.diff(np.concatenate(([0],cols.astype(int),[0])))==1).sum())
    return int(m.sum()), int(xs.max()-xs.min()+1), runs
def orange(a,bx):
    sub=a[bx[1]:bx[3]+1,bx[0]:bx[2]+1]; m=(sub[...,0]>215)&(sub[...,1]>85)&(sub[...,1]<135)&(sub[...,2]<60); return int(m.sum()), tuple(int(v) for v in sub[m].mean(axis=0).round())
red=lambda x: (x[...,0]>140)&(x[...,0]>1.6*x[...,2])
def reg(a,b,bx):
    m=np.zeros(sh,bool); m[b[1]:b[3],b[0]:b[2]]=True; m&=~grow(bx,12); return int((red(a)&m).sum())
yy,xx=np.mgrid[0:540,0:960]
def veins(a,bx,x0=480):
    dist=np.hypot(np.maximum(np.maximum(bx[0]-xx,xx-bx[2]),0),np.maximum(np.maximum(bx[1]-yy,yy-bx[3]),0)); m=np.zeros(sh,bool); m[230:430,x0:760]=True
    return int((red(a)&m&(dist>35)).sum())
N={f:L(NEW,f) for f in ALL}; J={f:L(JD(f),f) for f in ALL}; BX={f:capbox(J[f]) for f in ALL}
c=lambda v: ', '.join(format(x,',') for x in v)
def cnt(nm,fn,word=True):
    v=[fn(N[f],BX[f]) for f in ALL]; jv=[fn(J[f],BX[f]) for f in ALL]
    falls='falls' if v[0]>v[1]>v[2] else 'NO FALL'; under=[str(f) for f,a,b in zip(ALL,v,jv) if a<b]
    return '%s: %s [%s] (%s) %s%s.'%(nm,c(v),c(jv),', '.join('%+d'%(a-b) for a,b in zip(v,jv)),falls,(', UNDER on '+', '.join(under)) if under else '')
heads=['WRECK sheet %s, THE FLOOR TRIAL (the Builder 2:33 PM MT). DRAFT, scratch, NOT committed, NOT for tonight\'s join. RED = R over 140 and over 1.6 x B, cap box and 12 px out excluded, film px.'%NAME,
 TREE,
 '  '+cnt('LOW STRIP x 400-760, y 440-535',lambda a,bx: reg(a,(400,440,760,535),bx))+'   '+cnt('EAST x 760-960, y 180-440',lambda a,bx: reg(a,(760,180,960,440),bx)),
 '  '+cnt('VEINS x 480-760, y 230-430 (35 px off the cap)',lambda a,bx: veins(a,bx))+'   '+cnt('Clear of the arrow (x 610-760)',lambda a,bx: veins(a,bx,610)),
 '  '+cnt('CELL x 700-760, y 255-285',lambda a,bx: int(red(a)[255:285,700:760].sum()))+'   '+cnt('WHOLE',lambda a,bx: reg(a,(0,0,960,540),bx))]
heads+=EXTRA
tiles=[]
for f,k in TILES:
    n=L(NEW,f); j=L(JD(f),f); bx=capbox(j); a=n if k=='new' else j
    wn=word(a,bx); on=orange(a,bx)
    l1='%s FILE FRAME %d (film %d), whole, draft. SUBMIT cap x %d-%d, y %d-%d: orange %d film px, mean %s; word %d white film px, %d wide, %d runs.'%('THE FLOOR TREE.' if k=='new' else 'THE JOIN cb4be3a6 ALONE.',f,film[f],bx[0],bx[2],bx[1],bx[3],on[0],str(on[1]),wn[0],wn[1],wn[2])
    if k=='new':
        d=np.abs(j-n).max(axis=2); inb=grow(bx,0); ring=grow(bx,10)&~inb; wb=grow((570,89,750,108),0)
        ab=(bx[0]-6,bx[1]-7,bx[2]+7,bx[3]+12); ainb=grow(ab,0); aring=grow(ab,10)&~ainb
        l2='Against the join, film px that differ: cap box %d, its 10 px ring %d; whole button with its dark rim (x %d-%d, y %d-%d) %d, its 10 px ring %d; %s'%(int((d[inb]>0).sum()),int((d[ring]>0).sum()),ab[0],ab[2],ab[1],ab[3],int((d[ainb]>0).sum()),int((d[aring]>0).sum()),('words box %d (over 1 level: %d).'%(int((d[wb]>0).sum()),int((d[wb]>1).sum())) if f>=10237 else 'words box not counted (the words are not up yet).'))
    else:
        l2='The film as he saw it, for the count: the same frame of the join, 960x540, 1 film px = 1 px, nothing drawn on it, no heat of this trial in it.'
    tiles.append((a,l1,l2))
W=960; H=540; LAB=24; top=3+11*len(heads)
Sx=Image.new('RGB',(W, top+len(tiles)*(H+LAB)),(18,18,20)); dr=ImageDraw.Draw(Sx)
for i,h in enumerate(heads):
    assert dr.textlength(h,font=F(9))<W-8,(dr.textlength(h,font=F(9)),h)
    dr.text((5,2+11*i),h,font=F(9),fill=(235,235,235))
for i,(a,l1,l2) in enumerate(tiles):
    y=top+i*(H+LAB)
    for k,lab in enumerate((l1,l2)):
        assert dr.textlength(lab,font=F(9))<W-8,(dr.textlength(lab,font=F(9)),lab)
        dr.text((5,y+1+11*k),lab,font=F(9),fill=(255,255,0))
    Sx.paste(Image.fromarray(a.astype('uint8')),(0,y+LAB))
Sx.save(OUT); print(OUT,Sx.size,round(Sx.size[0]*Sx.size[1]/1e6,3),'MP')
for h in heads: print(h)
for a,l1,l2 in tiles: print(l1); print(l2)
