from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
head=["ITEM 9, lying beat, trial lenses for asks (a) and (b). DARK ROOM, draft tier on every tile. Whole frames small, two real-size cuts of the 1920 frame.",
"Drawn on scratch join j21 96784885 = fifteenth join cb4be3a6 + local camera a9dae8a9; sky commit 08095736. In scratch only, in no branch: acting draft 2 at (195, 495),",
"script.ts line 81 at (195, 495), arrow.ts closeRows with his lying rows, and these lenses: 'lies' az -118 el 35 tall 200 to 185; 'beaten' turned from az -180 to az -140 and to az -130,",
"el 16 to 26, focus opened to 0.6. MEASURED at 1920: he is about 525 px long at 8320, 875 px at 8516, 410 px at 8620, 525 px at 8680 (az -130). The smoke is not mended on these frames."]
tw,th=430,242; hh=22+16*(len(head)-1)+8; W=3*(tw+8)+8
S=Image.new('RGB',(W,hh+3*(th+16)),(18,18,18)); d=ImageDraw.Draw(S)
d.text((6,5),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((6,24+16*i),l,fill=(225,225,225),font=F)
def whole(dn,f): return Image.open(f'{dn}/f{f:06d}.png').convert('RGB').resize((tw,th),Image.LANCZOS)
def cut(dn,f,cx,cy): return Image.open(f'{dn}/f{f:06d}.png').convert('RGB').crop((cx-tw//2,cy-th//2,cx-tw//2+tw,cy-th//2+th))
tiles=[(whole('sd350',8320),"(a) 'lies' 8320, whole frame, az -118 el 35"),(cut('sd350',8320,900,800),"(a) 'lies' 8320, real-size cut at his tip"),(whole('sd350',8516),"'beaten' 8516, whole frame, az -130"),
(whole('sd310',8620),"(b) 8620 as sent before: az -180, open 0.35"),(whole('sd350',8620),"(b) 8620, az -130, open 0.6"),(cut('sd350',8620,770,590),"(b) 8620, az -130, real-size cut at his burnt tip"),
(whole('sd310',8680),"(b) 8680 as sent before: az -180, open 0.35"),(whole('sd34B4',8680),"(b) 8680, az -140, open 0.6"),(whole('sd350',8680),"(b) 8680, az -130, open 0.6")]
for i,(im,lab) in enumerate(tiles):
    x=8+(i%3)*(tw+8); y=hh+(i//3)*(th+16); d.text((x+2,y+1),lab,fill=(255,220,120),font=F); S.paste(im,(x,y+15))
S.save('sheetI9i-lenses.png'); print(S.size,S.size[0]*S.size[1]/1e6)
