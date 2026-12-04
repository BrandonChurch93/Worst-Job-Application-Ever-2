# Sheets 84c / 84d: the joint sheet (g): two frames of the walk WHOLE at 960 from the joint tree (wreck heat + arena smoke try 54 + arena day seams draft 15b).
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
S='/home/user/workspace/wja-scratch/c8/wreck/s47/'
NEW=sys.argv[1]; OUT=sys.argv[2]; NAME=sys.argv[3]; FR=[int(v) for v in sys.argv[4].split(',')]; ALL=[int(v) for v in sys.argv[5].split(',')]; EXTRA=sys.argv[6:]
L=lambda d,fr: np.asarray(Image.open(S+d+'/f%d.png'%fr).convert('RGB')).astype(int)
JD=lambda fr: 'b13' if fr==10106 else 'b14'
film={10106:13390,10250:13534,10310:13594,10370:13654}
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
REG=(('LOW STRIP x 400-760, y 440-535',(400,440,760,535)),('EAST x 760-960, y 180-440',(760,180,960,440)),('TRENCH x 300-960, y 200-540',(300,200,960,540)),('WHOLE TILE',(0,0,960,540)))
N={f:L(NEW,f) for f in ALL}; J={f:L(JD(f),f) for f in ALL}; BX={f:capbox(J[f]) for f in ALL}
heads=['WRECK sheet %s - THE JOINT SHEET (critic 12:33 ask g; Builder 12:55 point 5): wreck heat + arena smoke try 54 + arena day seams draft 15b, one tree on join cb4be3a6.'%NAME,
 'Arena seams at draft 15b, at the critic. File frames %s (film %s), each WHOLE 960x540, draft, 1 film px = 1 px. Nothing drawn on them. NOT committed.'%(' and '.join(str(f) for f in FR),' and '.join(str(film[f]) for f in FR)),
 'RED COUNT, film px (R over 140 and over 1.6 x B; the button\'s box and 12 px out excluded), this tree on %s; in brackets join cb4be3a6 alone; last, 10370 in 100 of 10250:'%', '.join(str(f) for f in ALL)]
parts=[]
for nm,b in REG:
    v=[reg(N[f],b,BX[f]) for f in ALL]; jv=[reg(J[f],b,BX[f]) for f in ALL]
    i0=ALL.index(10250) if 10250 in ALL else 0
    parts.append('%s: %s [%s] %d.'%(nm,', '.join(format(x,',') for x in v),', '.join(format(x,',') for x in jv),round(100*v[-1]/max(1,v[i0]))))
heads.append('  '+parts[0]+'   '+parts[1]); heads.append('  '+parts[2]+'   '+parts[3])
yy,xx=np.mgrid[0:540,0:960]
def veins(a,bx):
    dist=np.hypot(np.maximum(np.maximum(bx[0]-xx,xx-bx[2]),0),np.maximum(np.maximum(bx[1]-yy,yy-bx[3]),0)); m=np.zeros(sh,bool); m[230:430,480:760]=True
    return int((red(a)&m&(dist>35)).sum())
heads.append('  VEINS x 480-760, y 230-430, past 35 px of the cap: %s [%s]. '%(', '.join(format(veins(N[f],BX[f]),',') for f in ALL),', '.join(format(veins(J[f],BX[f]),',') for f in ALL)))
heads[-1]+=' '.join(EXTRA)
labs=[]
for f in FR:
    n=N[f]; j=J[f]; bx=BX[f]; d=np.abs(j-n).max(axis=2); inb=grow(bx,0); ring=grow(bx,10)&~inb; wb=grow((570,89,750,108),0)
    wn=word(n,bx); on=orange(n,bx); oj=orange(j,bx); wj=word(j,bx)
    ab=(bx[0]-6,bx[1]-7,bx[2]+7,bx[3]+12); ainb=grow(ab,0); aring=grow(ab,10)&~ainb
    labs.append(('FILE FRAME %d (film %d), whole, draft. SUBMIT cap x %d-%d, y %d-%d: orange %d px, mean %s (join %d, %s); word %d white px, %d wide, %d runs (join %d, %d, %d).'%(f,film[f],bx[0],bx[2],bx[1],bx[3],on[0],str(on[1]),oj[0],str(oj[1]),wn[0],wn[1],wn[2],wj[0],wj[1],wj[2]),
                 'Against the join, film px that differ: cap box %d, its 10 px ring %d; whole button with its dark rim (x %d-%d, y %d-%d) %d, its 10 px ring %d; %s'%(int((d[inb]>0).sum()),int((d[ring]>0).sum()),ab[0],ab[2],ab[1],ab[3],int((d[ainb]>0).sum()),int((d[aring]>0).sum()),('words box %d (over 1 level: %d).'%(int((d[wb]>0).sum()),int((d[wb]>1).sum())) if f>=10237 else 'words box not counted here (the lens still moves on this frame).'))))
W=960; H=540; LAB=24; top=3+11*len(heads)
Sx=Image.new('RGB',(W, top+len(FR)*(H+LAB)),(18,18,20)); dr=ImageDraw.Draw(Sx)
for i,h in enumerate(heads):
    assert dr.textlength(h,font=F(9))<W-8,(dr.textlength(h,font=F(9)),h)
    dr.text((5,2+11*i),h,font=F(9),fill=(235,235,235))
for i,f in enumerate(FR):
    y=top+i*(H+LAB)
    for k,lab in enumerate(labs[i]):
        assert dr.textlength(lab,font=F(9))<W-8,(dr.textlength(lab,font=F(9)),lab)
        dr.text((5,y+1+11*k),lab,font=F(9),fill=(255,255,0))
    Sx.paste(Image.fromarray(N[f].astype('uint8')),(0,y+LAB))
Sx.save(OUT); print(OUT,Sx.size,round(Sx.size[0]*Sx.size[1]/1e6,3),'MP')
for h in heads: print(h)
for l in labs: print(l[0]); print(l[1])
