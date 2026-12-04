import numpy as np
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); Y=(255,220,120)
fs=(8392,8398,8403); rows=(('A','sd1035',"A: the helm's last lens held"),('B','sd1036',"B: the sweep's lens 12 frames early"))
head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed. The 'warning' row with a lens, two ways: film frames 8076, 8082, 8087 (played 8392, 8398, 8403)."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + fight trial 4 + the wiring line (md5 514acd1d) + my scratch lenses. Film lengths on, 960x540 preview,"),
(F,"draft tier, each way one session begun on played 8392, ascending. No time moved. Tiles are whole frames at 480 wide. Yellow box: he with his shadow (his group hidden and drawn"),
(F,"again, over 24 of 255). A = { on boss, lift 150, az 172 rel, el 18, tall 440, fov 38, drop 0.2 }.  B = { on boss, lift 60, az -100, el 13, tall 540, fov 52 }.")]
G=6; T=480; th=270; W=G+3*(T+G); HH=8+len(head)*16+4; R=16+th+16
im=Image.new('RGB',(W,HH+2*R+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
for r,(k,dd,nm) in enumerate(rows):
    for i,f in enumerate(fs):
        a=Image.open(f'{dd}/none-f{f:06d}.png').convert('RGB'); b=Image.open(f'{dd}/him-f{f:06d}.png').convert('RGB')
        m=np.abs(np.asarray(a).astype(int)-np.asarray(b).astype(int)).max(2)>24; x=G+i*(T+G); yy=HH+r*R
        d.text((x+1,yy+1),f'{nm}: film frame {f-316}',font=S,fill=Y); q=a.copy()
        if m.sum():
            ys,xs=np.where(m); ImageDraw.Draw(q).rectangle((xs.min()-3,ys.min()-3,xs.max()+3,ys.max()+3),outline=Y,width=2)
            wh=m&(np.asarray(a).min(2)>170); wy=np.where(wh)[0]
            t=f'he: {int(m.sum())} px, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()} at 960 ({ys.max()-ys.min()+1} tall); bright px {int(wh.sum())}'
        else: t='he: 0 px changed: not in the picture'
        im.paste(q.resize((T,th),Image.LANCZOS),(x,yy+16)); d.text((x+1,yy+16+th+2),t,font=S,fill=(225,225,225)); print(k,f-316,t)
im.save('/tmp/k1/camera-warning-row-two-lenses.png'); print(im.size,im.size[0]*im.size[1]/1e6)
