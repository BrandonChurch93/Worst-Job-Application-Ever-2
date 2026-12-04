from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE FIGHT'S FIRST BLOW FROM DUE SOUTH, own 9037 to 9053, and a wide after it to 9090. DARK ROOM. DRAFT (preview 960, draft tier).",
"Join: scratch j24 07da4aca = wiring draft 7b4c3150 + its hold mend + local camera d0174c91 + fight to 489248d3 + the boss's scratch 4 to 7 and the acting's OLDER trial fist",
"(as in the fight helper's join); sky commit 08095736. Lengths ON (fight, rest, power-up; played = own + 566), no frame in a hold. Lenses uncommitted.",
"A3, 9033 to 9054, HELD: lens('mid', -90, 4, 420, 46, { at: [790, 590], lift: 175 }). RECKONED: the contact (783, 608, 93 up) at x 942 of 1920, 978 px inside the right edge.",
"A9, 9054 to 9091, HELD, the wide (the spear and his leap over it): lens('mid', -135, 12, 520, 46, { at: [770, 585], lift: 150 }). The cut falls 15 frames after the contact.",
"I SEE on A3: he white and broad to the lens, left of the raised plate; the barrel and the lit muzzle above the plate; the fist's flash between him and the plate on 9039;",
"small dark pieces along the lower edge. On A9: both whole, he small and white left of the boss; dark pieces low left; lightning on 9068."]
W=1280; hh=20+16*6+4; H=hh+14+540+14+180
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((5,3),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((5,20+16*i),l,fill=(225,225,225),font=F)
def im(f,dr='sd721',pre=''): return Image.open(f'{dr}/{pre}f{f+566:06d}.png').convert('RGB')
def tile(i,x,y,w,h,lab):
    d.text((x+3,y),lab,fill=(255,220,120),font=F); S.paste(i.resize((w,h),Image.LANCZOS),(x,y+14))
tile(im(9039),0,hh,960,540,'A3 9039, the contact, whole frame at 960')
tile(im(9037),970,hh,300,169,'A3 9037'); tile(im(9043),970,hh+183,300,169,'A3 9043'); tile(im(9053),970,hh+366,300,169,'A3 9053, last frame before the cut')
tile(im(9054,'sd731','W-'),0,hh+554,320,180,'A9 9054, first frame'); tile(im(9068,'sd731','W-'),320,hh+554,320,180,'A9 9068'); tile(im(9090,'sd731','W-'),640,hh+554,320,180,'A9 9090')
tile(im(9047),960,hh+554,320,180,'A3 9047')
S.save('sheetFb3-first-blow-south.png'); print(S.size,S.size[0]*S.size[1]/1e6,d.textlength(head[0],font=FB),[d.textlength(l,font=F) for l in head[1:]])
