from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
J="Join: scratch j24 07da4aca (wiring 7b4c3150 + hold mend + camera d0174c91 + fight 489248d3 + boss scratch 4 to 7 + acting OLDER fist); sky 08095736."
def make(name,head,tiles,pre,dr):
    W=960; hh=20+16*(len(head)-1)+2; H=hh+3*194
    S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
    d.text((5,3),head[0],fill=(255,220,120),font=FB)
    for i,l in enumerate(head[1:]): d.text((5,20+16*i),l,fill=(225,225,225),font=F)
    for i,(f,lab) in enumerate(tiles):
        x=(i%3)*320; y=hh+(i//3)*194
        d.text((x+3,y),lab,fill=(255,220,120),font=F); S.paste(Image.open(f'{dr}/{pre}-f{f+566:06d}.png').convert('RGB').resize((320,180),Image.LANCZOS),(x,y+14))
    S.save(name); print(name,S.size,S.size[0]*S.size[1]/1e6,d.textlength(head[0],font=FB),[d.textlength(l,font=F) for l in head[1:]])
make('camera-first-blow-turned-strip.png',
 ["CAMERA, THE FIRST BLOW, A3 TURNED, own 9033 to 9053, nine frames whole at 320. DARK ROOM. DRAFT (preview 960).",
  J,"Lengths ON (played = own + 566). Uncommitted. Row A3, HELD: lens('mid', -110, 4, 420, 46, { at: [790, 590], lift: 175 }). The contact is own 9039."],
 [(f,f'own {f}') for f in (9033,9036,9038,9040,9041,9044,9047,9050,9053)],'T2','sd791')
H={9054:139,9057:177,9061:114,9064:119,9068:88,9072:126,9075:182,9082:167,9090:152}
make('camera-a9-nearer.png',
 ["CAMERA, A9 NEARER (spear and leap), own 9054 to 9090, nine frames whole at 320. DARK ROOM. DRAFT (preview 960).",
  J,"Lengths ON (played = own + 566). Uncommitted. Row A9, HELD: lens('mid', -135, 12, 310, 46, { at: [720, 590], lift: 185 }). His white part's height at 960,",
  "MEASURED, on each tile. NOT MET on 9068 (88). RECKONED: 110 on 9068 needs tall 248 there; one even push from 310 gives 287 on 9068 (95 px), so no."],
 [(f,f'own {f}  he {H[f]} px tall at 960') for f in H],'W4','sd791')
