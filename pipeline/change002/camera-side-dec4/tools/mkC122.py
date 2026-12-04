from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
head=["CAMERA, THE SLAM, FROM THE CLEAN COMMITTED HEAD c4f5bcab (local, not pushed). DARK ROOM. DRAFT (preview 960, set down to 660).",
"Join: none; origin agent/c8s-wire-draft-notgreen 7b4c3150 + my two local commits f8196978, c4f5bcab; sky commit 08095736 is in it.",
"On this base CUE.SLAM is still 8226 (the round-one table's 8217 is in the wiring's slam tree only), so every slam frame stands 9 later here:",
"8226 and 8238 are the frames asked; 8235 and 8247 are the same moments as the slam tree's 8226 and 8238. The boss's try 8 is not in this head.",
"NOT IN THIS HEAD either: the table in cues.ts and the place where he lies (path.ts reading the acting helper's pain.ts). So here HE IS NOT IN THE FRAME on 8247."]
w,h=660,371; W=2*w; hh=20+17*4+4
S=Image.new('RGB',(W,hh+2*(h+16)),(18,18,18)); d=ImageDraw.Draw(S)
assert d.textlength(head[0],font=FB)<W-8; d.text((5,2),head[0],fill=(255,220,120),font=FB)
for i,l in enumerate(head[1:]):
    assert d.textlength(l,font=F)<W-8,l; d.text((5,20+17*i),l,fill=(225,225,225),font=F)
fr=[(8226,"8226 here: row slam-rear (not changed by this commit)"),(8238,"8238 here: the landing frame; the first lens, 1 of 13 frames into the ease"),(8235,"8235 here = the slam tree's 8226: trial 10's first lens, held"),(8247,"8247 here = the slam tree's 8238: 10 of 13 into the ease; I SEE NO ARROW")]
for k,(f,lab) in enumerate(fr):
    x=(k%2)*w; y=hh+(k//2)*(h+16)
    assert d.textlength(lab,font=F)<w-6,lab
    d.text((x+3,y+1),lab,fill=(255,220,120),font=F)
    S.paste(Image.open(f'sd961/f{f:06d}.png').convert('RGB').resize((w,h),Image.LANCZOS),(x,y+16))
S.save('camera-slam-commit-c4f5bcab-clean-head-frames.png'); print(S.size,S.size[0]*S.size[1]/1e6)
