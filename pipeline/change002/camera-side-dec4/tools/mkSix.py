import sys; sys.path.insert(0,'/tmp/k1')
from card import card, himmask, redeye
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); Y=(255,220,120)
part=int(sys.argv[1]); fs=((9548,9554,9560,9566,9572),(9578,9584,9590,9596))[part]
head=[(B,f"DARK ROOM. DRAFT SCRATCH, not committed. Shot A2 on the cure lens, every sixth frame, sheet {part+1} of 2."),
(F,"Join j24 (07da4aca; sky commit 08095736) + my local drafts to 4d6cd530 + fight trial 4 + the wiring line (md5 514acd1d)."),
(F,"A2: [lens('arrow', -145, 8, 260, 46, { at: [780, 545], lift: 40, soft: 0.85 })]. Film lengths on, 960x540 preview, draft tier."),
(F,"One session begun on played 9548, the nine frames ascending. Tiles 480 wide, whole frames. Card = the white card's longest span at 960.")]
G=6; W=G+2*(480+G); HH=8+len(head)*16+4; R=16+270+14; rows=(len(fs)+1)//2
im=Image.new('RGB',(W,HH+rows*R+4),(18,18,18)); d=ImageDraw.Draw(im); y=6
for f,t in head:
    assert d.textlength(t,font=f)<W-12,(t,d.textlength(t,font=f)); d.text((6,y),t,font=f,fill=(240,240,240)); y+=16
for i,f in enumerate(fs):
    p=f'sd1024/none-f{f:06d}.png'; c=card(p,himmask('sd1024',f)); e=redeye(p); x=G+(i%2)*(480+G); yy=HH+(i//2)*R
    d.text((x+1,yy+1),f'film frame {f-566} (played {f})',font=S,fill=Y); im.paste(Image.open(p).convert('RGB').resize((480,270),Image.LANCZOS),(x,yy+16))
    d.text((x+1,yy+16+270+1),f"card {c['long']} px; the boss's eye at ({e[0]}, {e[1]}) at 960",font=S,fill=(225,225,225)); print(f-566,c['long'],e)
out=f'camera-a2-cure-every-sixth-{part+1}.png'; im.save(out); print(out,im.size,im.size[0]*im.size[1]/1e6)
