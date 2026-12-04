from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
J="Join: j24 (07da4aca), film lengths on (played = frame + 566), the lens line set in the tree, uncommitted; sky commit 08095736."
L="A9: lens('mid', -143, 12, 310, 46, { at: [720, 590], lift: 185 }). The stump is pillar 1's, at the left edge of the frame."
def sheet(name,head,m,owns,labs):
    W=960; hh=20+17*3+4
    S=Image.new('RGB',(W,hh+len(owns)*(540+16)),(18,18,18)); d=ImageDraw.Draw(S)
    assert d.textlength(head,font=FB)<W-8,d.textlength(head,font=FB); d.text((5,2),head,fill=(255,220,120),font=FB)
    for i,l in enumerate([J,L,m]):
        assert d.textlength(l,font=F)<W-8,(l,d.textlength(l,font=F)); d.text((5,20+17*i),l,fill=(225,225,225),font=F)
    y=hh
    for o,lab in zip(owns,labs):
        d.text((3,y+1),lab,fill=(255,220,120),font=F); im=Image.open(f'sd971/W5-f{o+566:06d}.png').convert('RGB'); assert im.size==(960,540); S.paste(im,(0,y+16)); y+=556
    S.save(name); print(name,S.size,S.size[0]*S.size[1]/1e6)
sheet('camera-stump-a9-trial-least-9054-9059.png',"CAMERA, THE STUMP, A9 TRIAL az -143: the two frames of least gap, whole at 960. DARK ROOM. DRAFT.",
 "MEASURED gap, his outline to the stump, px at 960: 9054 76 black (his fist), his white edge about 60 by eye; 9059 79 black.",
 [9054,9059],["9054 (played 9620), whole, 960x540","9059 (played 9625), whole, 960x540"])
sheet('camera-stump-a9-trial-9058-9090.png',"CAMERA, THE STUMP, A9 TRIAL az -143: the third frame of least gap and 9090, whole at 960. DARK ROOM. DRAFT.",
 "MEASURED gap, his outline to the stump, px at 960: 9058 79 black (his fist), his white edge about 90 by eye; 9090 411 black.",
 [9058,9090],["9058 (played 9624), whole, 960x540","9090 (played 9656), whole, 960x540"])
