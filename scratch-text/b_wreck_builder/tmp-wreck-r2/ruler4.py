import sys
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
out=sys.argv[1]; items=[a.split(':') for a in sys.argv[2:]]  # src:x0:y0:w:h:scale
tiles=[]
for src,x0,y0,w,h,sc in items:
    x0,y0,w,h,sc=int(x0),int(y0),int(w),int(h),int(sc)
    im=Image.open(src).convert('RGB').crop((x0,y0,x0+w,y0+h)).resize((w*sc,h*sc),Image.NEAREST)
    T=Image.new('RGB',(w*sc+40,h*sc+20),(0,0,0)); T.paste(im,(40,20)); d=ImageDraw.Draw(T)
    for x in range(x0 - x0%10 + 10, x0+w, 10): d.line((40+(x-x0)*sc,12,40+(x-x0)*sc,19),fill=(255,255,0)); d.text((40+(x-x0)*sc-9,0),str(x),font=F,fill=(255,255,255)) if x%20==0 else None
    for y in range(y0 - y0%10 + 10, y0+h, 10): d.line((32,20+(y-y0)*sc,39,20+(y-y0)*sc),fill=(255,255,0)); d.text((2,20+(y-y0)*sc-6),str(y),font=F,fill=(255,255,255))
    d.text((2,0),src.split('/')[-1][1:6],font=F,fill=(0,255,0)); tiles.append(T)
cols=2; W=max(t.size[0] for t in tiles)*cols; rows=(len(tiles)+1)//2; Hs=[max(t.size[1] for t in tiles[r*2:r*2+2]) for r in range(rows)]
S=Image.new('RGB',(W,sum(Hs)),(30,30,30)); y=0
for r in range(rows):
    for k,t in enumerate(tiles[r*2:r*2+2]): S.paste(t,(k*(W//2),y))
    y+=Hs[r]
S.save(out); print(S.size)
