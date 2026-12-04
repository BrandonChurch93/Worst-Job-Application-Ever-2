import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage as ni
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
def label(d,x,y,lines,f=font):
    for i,t in enumerate(lines):
        w=d.textlength(t,font=f); d.rectangle([x,y+i*15,x+w+6,y+i*15+15],fill=(0,0,0)); d.text((x+3,y+i*15+1),t,fill=(255,255,255),font=f)
T=sys.argv[1]
TW,TH=320,300
op=lambda p: Image.open(p).convert('RGB')
def cut(p,box,scale): return op(p).crop(box).resize((TW,TH),Image.LANCZOS) if scale!=1 else op(p).crop(box)
ck=(650,205,810,355); ckh=tuple(2*v for v in ck)
sm=(590,160,750,310)
sp=(1140,780,1460,1080)
A=np.asarray(op('s47/fs/f10250.png')).astype(int); B=np.asarray(op('s47/fc/f10250.png')).astype(int)
dm=np.abs(A-B).max(axis=2); dcut=dm[ck[1]:ck[3],ck[0]:ck[2]]
n_crack=int((dcut>12).sum())
dimg=Image.fromarray(np.clip(dcut*4,0,255).astype('uint8')).convert('RGB').resize((TW,TH),Image.NEAREST)
def orange(p,box):
    x=np.asarray(op(p).crop(box)).astype(int); r,g,b=x[...,0],x[...,1],x[...,2]; o=(r>150)&(g>60)&(g<150)&(b<70)&(r-g>60); l,k=ni.label(o); s=ni.sum(o,l,range(1,k+1)) if k else np.array([]); return int(((s>=2)&(s<=30)).sum())
band=(500,400,1500,800)
cnt={s:orange(f's47/{s}/f10370.png',band) for s in ('h1','h2','h0')}
h1=np.asarray(op('s47/h1/f10370.png')).astype(int); h2=np.asarray(op('s47/h2/f10370.png')).astype(int)
nfl=int((np.abs(h1-h2).max(axis=2)[band[1]:band[3],band[0]:band[2]]>12).sum())
p=np.asarray(op('s47/p/f10166.png')).astype(int); q=np.asarray(op('s47/np/f10166.png')).astype(int)
nsm=int((np.abs(p-q).max(axis=2)[sm[1]:sm[3],sm[0]:sm[2]]>12).sum())
tiles=[
 (cut('s47/fs/f10250.png',ck,2),['10250 THE CRACK. The pushed line e243cbdc drawn','alone (older heads of the others), far side lens,','draft setting x2: a WHITE forked line']),
 (cut('s47/ph/f10250.png',ckh,1),['10250 the same place, the same wounds, on the','present boss and camera heads, near side lens,','FINAL setting, real px: a thin DARK line']),
 (dimg,['10250 DIFFERENCE in that cut between the pushed',f'line and the stone commit d21202f0: {n_crack} px.','I change nothing on the crack']),
 (cut('s47/p/f10166.png',sm,2),['10166 THE SMEAR, as it stands. Scratch join,','near side lens, draft setting x2: a pale upright','thread of smoke over the dark band']),
 (cut('s47/np/f10166.png',sm,2),['10166 my smoke and dust HIDDEN: the thread',f'stays ({nsm} px change in this cut, none of','them the thread)']),
 (cut('s47/n/f10166.png',sm,2),['10166 my whole layer HIDDEN: the thread stays.','It is not mine']),
 (cut('s47/h1/f10370.png',sp,1),['10370 THE SPECKS, as it stands. Scratch join,','near side lens, FINAL setting, real px:',f'{cnt["h1"]} orange specks in the band']),
 (cut('s47/h2/f10370.png',sp,1),['10370 one term of my band (the fleck) HIDDEN:',f'{cnt["h2"]} specks left; {nfl} px change in the band']),
 (cut('s47/h0/f10370.png',sp,1),['10370 my whole layer HIDDEN:',f'{cnt["h0"]} orange specks left; those are not mine']),
]
notes=[f'Sheet 58, {T}. Top row the crack, middle row the smear, bottom row the specks. No marks on the pictures.',
 'Top left is the pushed line as it draws alone (it lacks the newer heads of the others); the other join tiles: scratch join on the present heads.',
 'Specks counted as orange places of 2 to 30 px (film px) in the box of the band, x 500 to 1500, y 400 to 800 of the film frame.']
W=TW*3; S=Image.new('RGB',(W,TH*3+14*len(notes)+8),(0,0,0)); d=ImageDraw.Draw(S)
for i,(im,ls) in enumerate(tiles):
    x,y=(i%3)*TW,(i//3)*TH; S.paste(im,(x,y)); label(d,x+2,y+TH-15*len(ls)-2,ls)
for i,t in enumerate(notes):
    assert d.textlength(t,font=small)<W-10,t
    d.text((6,TH*3+4+14*i),t,fill=(255,255,255),font=small)
S.save('sheet58.png'); print(S.size,S.size[0]*S.size[1]/1e6,'crack diff',n_crack,'specks',cnt,'fleck px',nfl,'smear px',nsm)
