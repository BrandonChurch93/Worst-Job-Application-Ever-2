import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); Y=(255,220,120)
fs=(8392,8398,8403)
which=sys.argv[1]
if which=='AB':
    cols=(('sd1035',"A: the helm's last lens held"),('sd1036',"B: the sweep's lens 12 frames early")); out='camera-warning-row-two-lenses.png'
    head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed. The 'warning' row with a lens, ways A and B."),
    (F,"Film frames 8076, 8082, 8087 (played 8392, 8398, 8403). Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + fight trial 4"),
    (F,"+ the wiring line (md5 514acd1d) + my scratch lenses. Film lengths on, 960x540 preview, draft tier, each way one session begun on played 8392,"),
    (F,"ascending. No time moved. Tiles: whole frames at 480 wide. He = the page's arrow group hidden and drawn again, over 24 of 255."),
    (F,"A = { on boss, lift 150, az 172 rel, el 18, tall 440, fov 38, drop 0.2 }.   B = { on boss, lift 60, az -100, el 13, tall 540, fov 52 }.")]
else:
    cols=(('sd1037',"C: low, behind him to the south, both"),('sd1038',"D: from the south, both side by side")); out='camera-warning-row-lenses-c-d.png'
    head=[(B,"DARK ROOM. DRAFT SCRATCH, not committed. The 'warning' row with a lens, ways C and D (not asked: both hold him)."),
    (F,"Film frames 8076, 8082, 8087 (played 8392, 8398, 8403). Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + fight trial 4"),
    (F,"+ the wiring line (md5 514acd1d) + my scratch lenses. Film lengths on, 960x540 preview, draft tier, each way one session begun on played 8392,"),
    (F,"ascending. No time moved. Tiles: whole frames at 480 wide. Yellow box: he with his shadow (his group hidden and drawn again, over 24 of 255)."),
    (F,"C = { on mid, lift 0, az -30 rel, el 8, tall 330, span 0.5, fov 46, drop 0.1 }.   D = { on mid, lift 60, az -90, el 10, tall 300, span 0.6, fov 42, drop 0.1 }.")]
G=6; T=480; th=270; W=G+2*(T+G); HH=8+len(head)*16+4; R=16+th+16
im=Image.new('RGB',(W,HH+3*R+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
for c,(dd,nm) in enumerate(cols):
    for i,f in enumerate(fs):
        a=Image.open(f'{dd}/none-f{f:06d}.png').convert('RGB'); b=Image.open(f'{dd}/him-f{f:06d}.png').convert('RGB'); A=np.asarray(a).astype(int)
        m=np.abs(A-np.asarray(b).astype(int)).max(2)>24; x=G+c*(T+G); yy=HH+i*R
        d.text((x+1,yy+1),f'{nm}: film frame {f-316}',font=S,fill=Y); q=a.copy()
        if m.sum():
            ys,xs=np.where(m); ImageDraw.Draw(q).rectangle((max(0,xs.min()-3),max(0,ys.min()-3),min(959,xs.max()+3),min(539,ys.max()+3)),outline=Y,width=2)
            wh=m&(A.min(2)>150)&((A.max(2)-A.min(2))<40); t=f'he: {int(m.sum())} px, x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()} at 960'
            if wh.sum(): wy,wx=np.where(wh); t+=f'; pale card px {int(wh.sum())}, y {wy.min()}..{wy.max()}'
        else: t='he: 0 px changed, he is not in the picture'
        im.paste(q.resize((T,th),Image.LANCZOS),(x,yy+16)); d.text((x+1,yy+16+th+2),t,font=S,fill=(225,225,225)); print(nm[:1],f-316,t)
im.save('/tmp/k1/'+out); print(out,im.size,im.size[0]*im.size[1]/1e6)
