from PIL import Image, ImageDraw, ImageFont
def font(n): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
def im(w,f): return Image.open(f'K/yh{w}-f{f}.png').convert('RGB')
def sheet(name,lines,whole,tiles):
    f11=font(11); f12=font(12)
    top=8+len(lines)*17+4; H=top+540+2*(24+260)
    s=Image.new('RGB',(960,H),(18,18,18)); d=ImageDraw.Draw(s)
    for i,l in enumerate(lines):
        assert d.textlength(l,font=f11)<950,(i,d.textlength(l,font=f11)); d.text((6,6+i*17),l,font=f11,fill=(235,235,235))
    s.paste(im(*whole),(0,top))
    for i,(w,f,lab) in enumerate(tiles):
        x=(i%3)*320; y=top+540+(i//3)*284
        assert d.textlength(lab,font=f12)<314,(lab)
        s.paste(im(w,f).crop((640,0,960,260)),(x,y+24)); d.text((x+4,y+4),lab,font=f12,fill=(255,220,120) if w=='A' else (235,235,235))
    s.save(name); print(name,s.size,s.size[0]*s.size[1])
sheet('sheet-z13a.png',['Draft, scratch, preview 960. STRIKE ON 9558 (as now, on the cut). Top: film frame 9558 whole, AFTER. Tiles: sky box x 640 to 960, y 0 to 260, real size.',
 'After = local head 79c0f466 plus scratch: white down to the waist on the first frame, stroke dying, second flash 1 then 0.5, cloud lit on every lit frame.',
 'STRIKES: the far ground behind the near smoke column (foot at picture 795, 191: hidden by the column). LIGHTS: its cloud; a flat pale light on the far',
 'ground left of the column (no ball); a faint pale light on the far plates. Before = 79c0f466.'],
 ('N',9558),[('A',9558,'9558 BEFORE 79c0f466'),('N',9559,'9559 after'),('N',9560,'9560 after'),('N',9561,'9561 after (dark)'),('N',9565,'9565 after, second flash 1'),('N',9566,'9566 after, second flash 0.5')])
sheet('sheet-z13b.png',['Draft, scratch, preview 960. STRIKE MOVED TO 9562 (4 frames after the cut), second flash on 9569, 9570. Top: film frame 9562 whole, AFTER.',
 'Tiles: sky box x 640 to 960, y 0 to 260, real size. Same draft as z13a in all else. Before = 79c0f466 (strike on 9558), so 9562 before has no stroke.',
 'STRIKES: the far ground LEFT of the near smoke column, foot in the open at picture 752, 177; nothing stands there. LIGHTS: its cloud; a flat pale light',
 'on the ground at the foot; a faint pale light on the far plates. The white ball of the head at the foot is switched off here (it showed once the foot was in the open).'],
 ('P',9562),[('A',9562,'9562 BEFORE 79c0f466 (dark there)'),('P',9561,'9561 after (not yet struck)'),('P',9563,'9563 after'),('P',9564,'9564 after'),('P',9569,'9569 after, second flash 1'),('P',9570,'9570 after, second flash 0.5')])
