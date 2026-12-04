from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9 (c3): 'beaten' 8516 to 8682 mended: one eased push in from the south (az -100, el 48), no bend, no third lens. DARK ROOM. Tier: DRAFT (2 samples).",
"Why: from due west (sheet I9q) he was seen along his own length, so he read as a thin curled strip when he rises on his edge at 8560 and 8600. From the south his face is to the lens in every frame.",
"No cut inside 8516 to 8682; he is not moved from (195, 495); no part of pillar 0 or its plate is in any frame (the dark band top right is its shadow on the floor).",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch: acting draft 2 at (195, 495), script.ts line 81 at (195, 495),",
"arrow.ts closeRows with his lying rows, the eased lying rows (way A), this 'beaten'. Keys: 8516 aim (201.2, 534.4) tall 91.6; 8682 aim (194.9, 520.7) tall 62.8; both az -100, el 48, fov 24, lift 18, open 0.6.",
"Over each small frame: floor at his left, right, above, below, px at 1920, MEASURED. His burnt tip stands 78 px under the top edge at 8560 and 79 px at 8600.",
"RECKONED, not seen: the plate is about 150 px beyond the top edge at 8560 and 8600 and about 90 px beyond it at 8516. In the cuts his outline is doubled: he is rising, and a draft has two samples."]
T=[(8516,'346, 266, 250, 234'),(8560,'526, 701, 78, 492'),(8600,'462, 629, 79, 431'),(8682,'385, 318, 270, 216')]
C=[(8560,525,72,'he fills the cut from edge to edge'),(8600,458,74,'his stem end and lower edge are off the cut')]
tw=250; th=141; cw=696; ch=520; hh=22+16*(len(head)-1)+6
W=1400; H=hh+14+th+16+ch
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
for n,(f,note) in enumerate(T):
    x=2+n*(tw+4); y=hh
    d.text((x+2,y),f'{f} floor: {note}',fill=(255,220,120),font=F)
    S.paste(Image.open(f'sd531/f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x,y+14))
for n,(f,cx,cy,note) in enumerate(C):
    x=2+n*(cw+4); y=hh+14+th+2
    d.text((x+2,y),f'{f} REAL SIZE cut {cw} by {ch} from ({cx}, {cy}): {note}',fill=(255,220,120),font=F)
    S.paste(Image.open(f'sd531/f{f:06d}.png').convert('RGB').crop((cx,cy,cx+cw,cy+ch)),(x,y+14))
S.save('sheetI9t-south.png'); print(S.size,S.size[0]*S.size[1]/1e6, max(d.textlength(l,font=F) for l in head[1:]), d.textlength(head[0],font=FB), [d.textlength(f'{f} floor: {note}',font=F) for f,note in T], [d.textlength(f'{f} REAL SIZE cut {cw} by {ch} from ({cx}, {cy}): {note}',font=F) for f,cx,cy,note in C])
