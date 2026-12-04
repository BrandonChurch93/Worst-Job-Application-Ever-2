from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE STUMP PROBE, shot A9 (43.3+, frames 9054 to 9090): the lens as probed (az -135) beside a trial turned 8 degrees (az -143). DARK ROOM. DRAFT (960).",
"Join: j24 (07da4aca), film lengths on (played = frame + 566), the lens line set in src/boss/film/shots.ts, uncommitted; sky commit 08095736.",
"As probed: A9 lens('mid', -135, 12, 310, 46, { at: [720, 590], lift: 185 }). Trial: the same with az -143. The stump is pillar 1's.",
"MEASURED least gap, his outline to the stump, px at 960. az -135, all 37 frames: under 40 on 9054 to 9062 (5 by eye on 9054) and on 9070 to 9079 (15 on 9076).",
"Trial az -143, 14 frames drawn of 37: 9054 about 60 (white edge, by eye on the cut), every other drawn frame 76 or more (9055 81, 9058 79, 9073 83, 9076 79)."]
W=1320; hh=20+17*4+4; w,h=330,186
S=Image.new('RGB',(W,hh+2*(h+16)+16+264),(18,18,18)); d=ImageDraw.Draw(S)
assert d.textlength(head[0],font=FB)<W-8,d.textlength(head[0],font=FB); d.text((5,2),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]):
    assert d.textlength(l,font=F)<W-8,(l,d.textlength(l,font=F)); d.text((5,20+17*i),l,fill=(225,225,225),font=F)
def fr(dd,tag,o): return Image.open(f'{dd}/{tag}-f{o+566:06d}.png').convert('RGB')
y=hh
for r,(dd,tag,lab) in enumerate([('sd791','W4','az -135'),('sd971','W5','trial az -143')]):
    for k,o in enumerate([9054,9064,9076,9090]):
        d.text((k*w+3,y+1),f'{o} {lab}, whole',fill=(255,220,120),font=F); S.paste(fr(dd,tag,o).resize((w,h),Image.LANCZOS),(k*w,y+16))
    y+=h+16
box=(30,290,250,466)
for k,(dd,tag,o,lab) in enumerate([('sd791','W4',9054,'9054 az -135'),('sd971','W5',9054,'9054 trial az -143'),('sd791','W4',9076,'9076 az -135'),('sd971','W5',9076,'9076 trial az -143')]):
    d.text((k*w+3,y+1),f'{lab}: x {box[0]} to {box[2]}, y {box[1]} to {box[3]}, 1.5x',fill=(255,220,120),font=F)
    S.paste(fr(dd,tag,o).crop(box).resize((330,264),Image.LANCZOS),(k*w,y+16))
S.save('camera-stump-probe-a9.png'); print(S.size,S.size[0]*S.size[1]/1e6)
