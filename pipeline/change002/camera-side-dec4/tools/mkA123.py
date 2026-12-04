import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ni
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
SET={'A1':(9440,9476,9512,9545),'A2':(9548,9563,9581,9596),'A3':(9599,9606,9613,9619)}
RNG={'A1':'film 8868 to 8981 (played 9434 to 9547)','A2':'film 8982 to 9032 (played 9548 to 9598)','A3':'film 9033 to 9053 (played 9599 to 9619)'}
k=sys.argv[1]; fs=SET[k]; FW,FH=340,191; CW,CH=340,240; G=6; W=G+4*(FW+G)
head=[(B,f"DARK ROOM. DRAFT SCRATCH, not committed, not pushed. Shot {k}, {RNG[k]}: OLD beside NEW, the lens clock inside the fight."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + fight trial 3 (md5 c4e9b185). Film lengths on, 960x540 preview, draft tier."),
(F,"OLD: no mend (the lens reads the file clock, which the lengths hold). NEW: the wiring helper's line alone (md5 514acd1d), gated to the fight; my way (b) is out."),
(F,"Each side drawn in one session begun on the same frame (A1, A2 from played 9434; A3 from 9599), same order. Top: OLD whole frame small. Middle: NEW whole frame small."),
(F,"Bottom: NEW at real size, a cut round him (boxed on the frame above). Under each: px that differ OLD to NEW on the 960 frame (and those over 24 of 255).")]
HH=8+len(head)*16+4; R1=FH+16; R3=CH+16+14
im=Image.new('RGB',(W,HH+2*R1+R3+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
def blob(a):
    a=a.astype(int); m=(a.min(axis=2)>225)&((a.max(axis=2)-a.min(axis=2))<14); lab,n=ni.label(m)
    sz=ni.sum(m,lab,range(1,n+1)); i=int(np.argmax(sz))+1; ys,xs=np.where(lab==i); return (xs.min()+xs.max())//2,(ys.min()+ys.max())//2
DY=int(sys.argv[2]) if len(sys.argv)>2 else 0
OV={}
#OV=eval(open(f'/tmp/k1/mkA123-{k}.ov').read()) if len(sys.argv)>2 else {}
for i,f in enumerate(fs):
    C='E' if f<9599 else 'H'
    o=Image.open(f'pf/{C}-0/P-f{f:06d}.png').convert('RGB'); n=Image.open(f'pf/{C}-a/P-f{f:06d}.png').convert('RGB')
    D=np.abs(np.asarray(o).astype(int)-np.asarray(n).astype(int)).max(axis=2); p0,p24=int((D>0).sum()),int((D>24).sum())
    cx,cy=OV.get(f) or blob(np.asarray(n)); cy+=DY; x0=min(max(cx-CW//2,0),960-CW); y0=min(max(cy-CH//2,0),540-CH)
    x=G+i*(FW+G)
    d.text((x+1,HH+1),f'OLD: film frame {f-566} (played {f})',font=S,fill=(255,220,120)); im.paste(o.resize((FW,FH),Image.LANCZOS),(x,HH+16))
    nb=n.copy(); ImageDraw.Draw(nb).rectangle((x0,y0,x0+CW,y0+CH),outline=(255,220,120),width=3)
    d.text((x+1,HH+R1+1),f'NEW: film frame {f-566} (played {f})',font=S,fill=(255,220,120)); im.paste(nb.resize((FW,FH),Image.LANCZOS),(x,HH+R1+16))
    d.text((x+1,HH+2*R1+1),f'NEW, real size: x {x0} to {x0+CW}, y {y0} to {y0+CH}',font=S,fill=(255,220,120)); im.paste(n.crop((x0,y0,x0+CW,y0+CH)),(x,HH+2*R1+16))
    t=f'OLD to NEW: {p0:,} px differ (over 24: {p24:,})'; assert d.textlength(t,font=S)<FW,t; d.text((x+1,HH+2*R1+16+CH+1),t,font=S,fill=(225,225,225))
    print(k,f,'cut',x0,y0,p0,p24)
out=f'camera-clock-old-new-{k}.png'; im.save(out); print(out,im.size,im.size[0]*im.size[1]/1e6)
