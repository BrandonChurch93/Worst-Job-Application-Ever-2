from PIL import Image, ImageDraw, ImageFont
import os
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
except: font=fb=None
TW,TH,LB=336,189,14
frames=[10106,10166,10250,10370]
cols=[('K0','before, all on'),('K0x','before, wreck layer off'),('Kb','after, all on'),('Kbx','after, wreck layer off')]
heads=["SHEET 72a, DRAFT, uncommitted, film only. Blast scorch cut by the reach of the wreck ground, by day (roomDayNow, from GONE).",
       "Join cb4be3a6 + my finish.ts. STAND-IN MASK (not the wreck helper's export): 0.86 of the band along the beam's line, smooth edge. Draft tier. Day light (after GONE), not the dark room."]
H=34+len(frames)*(TH+LB)
W=Image.new('RGB',(TW*4,H),(24,24,24)); d=ImageDraw.Draw(W)
d.text((4,2),heads[0],fill=(255,255,255),font=fb); d.text((4,18),heads[1],fill=(220,220,220),font=font)
for r,f in enumerate(frames):
    for c,(t,lab) in enumerate(cols):
        p=f'/tmp/s197-{f}-{t}.png'; x=c*TW; y=34+r*(TH+LB)
        if os.path.exists(p):
            W.paste(Image.open(p).convert('RGB').resize((TW,TH),Image.LANCZOS),(x,y+LB))
            d.text((x+3,y),f'{f} {lab}',fill=(255,255,255),font=font)
        else:
            d.text((x+3,y),f'{f} {lab}: not drawn',fill=(160,160,160),font=font)
W.save('/tmp/c8s-arena-sheet72a.png'); print(W.size, W.size[0]*W.size[1]/1e6)
# real size cuts at 10250
box=(600,560,1070,1060)
tiles=[]
for t,lab in cols:
    p=f'/tmp/s197-10250-{t}.png'
    if not os.path.exists(p): continue
    c=Image.open(p).convert('RGB').crop(box); tiles.append((c,lab))
bw=box[2]-box[0]; bh=box[3]-box[1]
B=Image.new('RGB',(bw*len(tiles),bh+34),(24,24,24)); d=ImageDraw.Draw(B)
d.text((4,2),"SHEET 72b, DRAFT, uncommitted. 10250 at real size, film px (%d,%d)-(%d,%d): the lower left edge of the wreck ground. STAND-IN MASK. Day light, draft tier."%box,fill=(255,255,255),font=fb)
for i,(c,lab) in enumerate(tiles):
    B.paste(c,(i*bw,34)); d.text((i*bw+4,19),lab,fill=(230,230,230),font=font)
B.save('/tmp/c8s-arena-sheet72b.png'); print(B.size, B.size[0]*B.size[1]/1e6)
