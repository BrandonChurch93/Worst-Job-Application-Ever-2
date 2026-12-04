from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE FIGHT'S FIRST BLOW, shot A3, own frames 9037 to 9047 (film 9603 to 9613, lengths ON). DARK ROOM. DRAFT (preview size, draft tier).",
"Join: scratch j23 5697b65a = wiring draft de41714c + local camera d0174c91 + the fight helper's af4d3e0b (its patch of 07:54Z); sky commit 08095736. Lens uncommitted.",
"A3: lens('mid', -135, 10, 235, 46, { span: 0.5, lift: 55 }), held on the blow: aim (815, 569), 100 up, 382 tall. The eye is south-west, behind his left shoulder.",
"RECKONED: the contact of 9039 (783, 608, 93 up) falls at x 976 of 1920, 944 px inside the right edge. I SEE: he whole and white left of the near foreleg, its claws",
"before his right edge; the boss whole; his striking fist is NOT seen (he is seen from behind his left shoulder), the rear glove black on lit floor; a dark block low right.",
"Drawn and dropped: from due south (az -90, el 4, aim (700, 590), tall 380) he is edge-on at 9039, a white sliver beside the foreleg; az -75 and -105 the same or worse."]
W=1280; hh=20+16*5+4; H=hh+14+540+14+180
S=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(S)
d.text((5,3),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]): d.text((5,20+16*i),l,fill=(225,225,225),font=F)
def im(f): return Image.open(f'sd661/f{f+566:06d}.png').convert('RGB')
def tile(f,x,y,w,h,lab):
    d.text((x+3,y),lab,fill=(255,220,120),font=F); S.paste(im(f).resize((w,h),Image.LANCZOS),(x,y+14))
tile(9039,0,hh,960,540,'9039, the contact, whole frame at 960')
tile(9037,970,hh,300,169,'9037'); tile(9041,970,hh+183,300,169,'9041'); tile(9043,970,hh+366,300,169,'9043')
tile(9045,0,hh+554,320,180,'9045'); tile(9047,320,hh+554,320,180,'9047')
d.text((643,hh+554),'9039, around the contact at its real size (640 by 180 of 960 by 540)',fill=(255,220,120),font=F); S.paste(im(9039).crop((168,205,808,385)),(640,hh+568))
S.save('sheetFb-first-blow.png'); print(S.size,S.size[0]*S.size[1]/1e6,d.textlength(head[0],font=FB),[d.textlength(l,font=F) for l in head[1:]])
