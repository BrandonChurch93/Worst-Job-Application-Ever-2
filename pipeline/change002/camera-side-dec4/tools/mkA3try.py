import sys; sys.path.insert(0,'/tmp/k1')
from card import card, himmask
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ni
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); Y=(255,220,120)
def eyebox(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); m=(a[...,0]>215)&(a[...,1]<140)&(a[...,2]<100); m[300:]=False
    lab,n=ni.label(ni.binary_dilation(m,iterations=8)); best=None
    for i in range(1,n+1):
        ys,xs=np.where((lab==i)&m)
        if best is None or len(xs)>best[0]: best=(len(xs),int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max()))
    return best
part=int(sys.argv[1]); fs=((9599,9601,9603),(9606,9613))[part]
head=[(B,f"DARK ROOM. DRAFT SCRATCH, not committed. Shot A3: the TAKEN cure lens beside a TRY for the rear fist on the stump, sheet {part+1} of 2."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + fight trial 4 + the wiring line (md5 514acd1d). Film lengths on, 960x540 preview, draft tier."),
(F,"TAKEN: A3: [lens('mid', -135, 10, 235, 46, { span: 0.5, lift: 55, soft: 0.35 })]. Session begun on played 9599, ascending (9599 to 9603, 9606, 9613, 9619)."),
(F,"TRY: A3: [lens('mid', -147, 10, 235, 46, { span: 0.5, lift: 55, soft: 0.35 }), lens('mid', -135, 10, 235, 46, { span: 0.5, lift: 55 })]: from 12 degrees further"),
(F,"round, easing to the taken side over the shot. Session begun on played 9599, ascending (9599, 9601, 9603, 9606, 9613). Lens only: no time, no blow, no pose moved."),
(F,"Each frame: the whole frame small with the cut boxed, then the cut 360x200 at real size, centred on his card. Card = the white card's longest span at 960.")]
G=6; SW,SH,CW,CH=280,158,360,200; W=G+2*(SW+G+CW+G); HH=8+len(head)*16+4; R=16+CH+30
im=Image.new('RGB',(W,HH+len(fs)*R+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
for i,f in enumerate(fs):
    for j,(D,t) in enumerate((('sd1020','TAKEN'),('sd1026','TRY'))):
        p=f'{D}/none-f{f:06d}.png'; hm=himmask(D,f); c=card(p,hm); e=eyebox(p); im0=Image.open(p).convert('RGB')
        cx=(c['x0']+c['x1'])//2; cy=(c['y0']+c['y1'])//2; x0=min(960-CW,max(0,cx-CW//2)); y0=min(540-CH,max(0,cy-CH//2))
        ys,xs=np.where(hm); x=G+j*(SW+G+CW+G); yy=HH+i*R
        d.text((x+1,yy+1),f'{t}: film frame {f-566} (played {f})',font=S,fill=Y)
        q=im0.copy(); ImageDraw.Draw(q).rectangle((x0,y0,x0+CW,y0+CH),outline=Y,width=3); im.paste(q.resize((SW,SH),Image.LANCZOS),(x,yy+16)); im.paste(im0.crop((x0,y0,x0+CW,y0+CH)),(x+SW+G,yy+16))
        d.text((x+1,yy+16+SH+4),f"card {c['long']} px",font=S,fill=(225,225,225)); d.text((x+1,yy+16+SH+17),f"cut x {x0}..{x0+CW}, y {y0}..{y0+CH}",font=S,fill=(225,225,225))
        d.text((x+1,yy+16+CH+1),f"card {c['long']} px; boss's eye x {e[1]}..{e[2]}, y {e[3]}..{e[4]}; he and his shadow x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}",font=S,fill=(225,225,225))
        print(t,f-566,'card',c['long'],'eye',e[1:],'him+shadow',xs.min(),xs.max(),ys.min(),ys.max())
out=f'camera-a3-taken-try-{part+1}.png'; im.save(out); print(out,im.size,im.size[0]*im.size[1]/1e6)
