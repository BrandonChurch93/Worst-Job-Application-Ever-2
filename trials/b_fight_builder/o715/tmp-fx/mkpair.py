from PIL import Image, ImageDraw, ImageFont
import sys
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
except Exception: F=FB=ImageFont.load_default()
head=[l.rstrip('\n') for l in open('/tmp/fx/pairhead.txt')]
assert all(len(l)<=131 for l in head), [len(l) for l in head]
W,H=720,405; top=20*len(head)+8
s=Image.new('RGB',(2*W,top+22+H),(16,16,16)); d=ImageDraw.Draw(s)
for i,l in enumerate(head): d.text((6,4+20*i),l,fill='white',font=FB if i==0 else F)
for i,(p,t) in enumerate((('/tmp/fxB/t136/on-f013166.png','stamps ON'),('/tmp/fxB/t137/off-f013166.png','stamps OFF'))):
    im=Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS); s.paste(im,(i*W,top+22))
    d.text((i*W+6,top+3),f'played 13166 on join 6dbb0533 (file 10250, walk frame 180 of 300) - {t} - draft tier - join 6dbb0533',fill=(255,220,120),font=F)
    # button + words boxes (close view px = page-(300,270)), scaled .75
    for bx in ((535,330,785,430),(540,70,780,130)):
        d.rectangle([i*W+bx[0]*.75,top+22+bx[1]*.75,i*W+bx[2]*.75,top+22+bx[3]*.75],outline=(0,255,255))
out='/home/user/workspace/wja-scratch/c8/fight/sheets/pair-stamps-walk-13166-draft.png'; s.save(out); print(out,s.size,s.size[0]*s.size[1]/1e6,'MP')
