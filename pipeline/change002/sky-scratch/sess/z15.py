from PIL import Image, ImageDraw, ImageFont
def font(n): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
def im(w,f): return Image.open(f'K/{w}-f{f}.png').convert('RGB')
f11=font(11); f12=font(12)
lines=['COMMITTED, local, not pushed: 9c5c93a3, drawn from a clean copy of it, preview 960. Top: film frame 9562 whole, AFTER.',
 'Tiles: sky box x 640 to 960, y 0 to 260, real size. BEFORE = 79c0f466 from the same session (its strike is on 9558, so 9562 is dark there).',
 'In it: strike on 9562, dying over three frames, second flash on 9569 (1) and 9570 (0.5), cloud lit on each lit frame, no ball at the foot.',
 'NOT in it: the foot on the ground, the streak, the light on him and the machine (draft z14, unruled). The foot still ends in the air at (752, 177).']
top=8+len(lines)*17+4; H=top+540+2*(24+260)
s=Image.new('RGB',(960,H),(18,18,18)); d=ImageDraw.Draw(s)
for i,l in enumerate(lines):
    assert d.textlength(l,font=f11)<950,(i,d.textlength(l,font=f11)); d.text((6,6+i*17),l,font=f11,fill=(235,235,235))
s.paste(im('ycA',9562),(0,top))
for i,(w,f,lab) in enumerate((('yhA',9562,'9562 BEFORE 79c0f466 (dark there)'),('ycA',9563,'9563 after'),('ycA',9564,'9564 after'),('ycA',9558,'9558 after (no strike on the cut now)'),('ycA',9569,'9569 after, second flash 1'),('ycA',9570,'9570 after, second flash 0.5'))):
    x=(i%3)*320; y=top+540+(i//3)*284
    s.paste(im(w,f).crop((640,0,960,260)),(x,y+24)); d.text((x+4,y+4),lab,font=f12,fill=(255,220,120) if w=='yhA' else (235,235,235))
s.save('sheet-z15-commit.png'); print(s.size,s.size[0]*s.size[1])
