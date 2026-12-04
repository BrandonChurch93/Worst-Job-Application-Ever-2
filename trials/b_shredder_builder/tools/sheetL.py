import sys, sheetH as h
from PIL import Image, ImageDraw
h.OUT='/home/user/workspace/scratch/L/'
JOIN='TRIAL v7b, behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (branch agent/c8s-shredder); draft tier (2 samples), 1920x1080 drawn; tests/b-video.test.ts fails on the clean join too (not mine to mend).'
def top(out,frames,head,note):
    W=1920; hl=h.headlines(head,W,10); y0=len(hl)*13+8; ch=16
    H=y0+2*(200+ch)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
    for i,f in enumerate(frames):
        im=Image.open(h.S%f).convert('RGB').resize((960,540),Image.LANCZOS).crop((0,0,960,200))
        x=(i%2)*960; y=y0+(i//2)*(200+ch); o.paste(im,(x,y)); h.tag(d,x,y,'%d top 200 px at 960'%f)
        d.text((x+4,y+202),note[i],font=h.F(9),fill=h.CAP)
    assert W*H<=1150000,(W,H)
    o.save(h.OUT+out,optimize=True); print(out,W,H,round(W*H/1e6,3))
def big(out,f,sides,head,cap):
    W=1440; hl=h.headlines(head,W,10); y0=len(hl)*13+8; H=y0+540+16
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
    o.paste(Image.open(h.S%f).convert('RGB').resize((960,540),Image.LANCZOS),(0,y0)); h.tag(d,0,y0,'%d whole at 960'%f)
    for i,g in enumerate(sides):
        o.paste(Image.open(h.S%g).convert('RGB').resize((480,270),Image.LANCZOS),(960,y0+i*270)); h.tag(d,960,y0+i*270,'%d whole at 480'%g)
    d.text((4,y0+542),cap,font=h.F(9),fill=h.CAP)
    assert W*H<=1150000,(W,H)
    o.save(h.OUT+out,optimize=True); print(out,W,H,round(W*H/1e6,3))
