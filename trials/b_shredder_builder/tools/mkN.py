import json, math, him, sheetH as h
from PIL import Image, ImageDraw
h.OUT='/home/user/workspace/scratch/N/'
K='/home/user/workspace/scratch/keep/cine8/frame-%06d-hd-draft.png'
JOIN='TRIAL v8, behind CINE.on, UNCOMMITTED, on c73385a2 over join cb4be3a6 (branch agent/c8s-shredder); draft tier (2 samples), drawn 1920x1080; tests/b-video.test.ts fails on the clean join too (not mine to mend).'
R={r['frame']:r for r in map(json.loads,open('cam8.jsonl'))}
def depth(f):
    r=R[f]; c=him.cam(r); d=math.hypot(r['x']-668,r['y']-800)
    a=him.proj(c,668,800,34); b=him.proj(c,668,790,34); s=math.hypot(a[0]-b[0],a[1]-b[1])/10
    return (87.7-d)*s
def strip(out,frames,box,cols,head,cap,scale=1.0):
    x0,y0,x1,y1=box; tw=int((x1-x0)*scale); th=int((y1-y0)*scale)
    W=cols*tw; hl=h.headlines(head,W,10); top=len(hl)*13+8; ch=28; rows=(len(frames)+cols-1)//cols; H=top+rows*(th+ch)
    o=Image.new('RGB',(W,H),h.BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*13+4),t,font=h.F(10),fill=c)
    for i,f in enumerate(frames):
        im=Image.open(K%f).convert('RGB').crop(box)
        if scale!=1: im=im.resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=top+(i//cols)*(th+ch); o.paste(im,(x,y)); h.tag(d,x,y,str(f))
        for j,l in enumerate(cap(f)): d.text((x+3,y+th+1+j*12),l,font=h.F(9),fill=h.CAP)
    assert W*H<=1150000,(W,H,W*H)
    o.save(h.OUT+out,optimize=True); print(out,W,H,round(W*H/1e6,3))
