import sheetH as h
from PIL import Image, ImageDraw
h.OUT='/home/user/workspace/scratch/Q/'
JOIN='TRIAL v11, behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (branch agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080; tests/b-video.test.ts fails on the clean join too (not mine to mend).'
def P(f):
    import os
    for k in ('cine12','cine11','cine10','cine9'):
        p='/home/user/workspace/scratch/keep/%s/frame-%06d-hd-draft.png'%(k,f)
        if os.path.exists(p): return p
    raise SystemExit('no frame %d'%f)
def row(out,cells,tw,th,cols,head,cl=2,fs=10):
    W=cols*tw; hl=h.headlines(head,W,fs); y0=len(hl)*13+8; ch=cl*12+4; nr=(len(cells)+cols-1)//cols; H=y0+nr*(th+ch)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(fs),fill=c)
    for i,(f,lab,cap) in enumerate(cells):
        im=Image.open(P(f) if isinstance(f,int) else f).convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=y0+(i//cols)*(th+ch); o.paste(im,(x,y)); h.tag(d,x,y,lab)
        ls=h.wrap(cap,tw,9) if cap else []; assert len(ls)<=cl,(f,len(ls))
        for j,l in enumerate(ls): d.text((x+4,y+th+2+j*12),l,font=h.F(9),fill=h.CAP)
    assert W*H<=1150000,(W,H,W*H)
    o.save(h.OUT+out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
