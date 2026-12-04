from PIL import Image, ImageDraw, ImageFont
import sys
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
BG=(27,27,29); INK=(236,231,221); WARN=(255,170,90)
S='/home/user/workspace/wjae/out/work/seq/frame-%06d-hd-draft.png'
C='a20547fa'
ID='Join cb4be3a6, commit '+C+' on the trial borders 0e916278 (local, agent/c8s-shredder, no push). Draft tier, drawn at 1920. Film only; the live site is unchanged.'
T='tests/b-video.test.ts fails on the clean join too ("expected 18400f8e to be 2acd56e0"); not mine to mend.'
def wrap(head,W,fs):
    m=ImageDraw.Draw(Image.new('RGB',(8,8))); lines=[]
    for t,c in head:
        cur=''
        for w in t.split(' '):
            if cur and m.textlength(cur+' '+w,font=F(fs))>W-14: lines.append((cur,c)); cur=w
            else: cur=(cur+' '+w) if cur else w
        lines.append((cur,c))
    return lines
def sheet(out, cells, tw, th, cols, head, fs=11, lh=15):
    # cells: (frame, crop or None, label)
    n=len(cells); nr=(n+cols-1)//cols; W=cols*tw
    head=wrap(head,W,fs); y0=len(head)*lh+8; H=y0+nr*th
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(head): d.text((6,i*lh+4),t,font=F(fs),fill=c)
    for i,(f,crop,lab) in enumerate(cells):
        im=Image.open(S%f if isinstance(f,int) else f).convert('RGB')
        if crop: im=im.crop(crop)
        if im.size!=(tw,th): im=im.resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=y0+(i//cols)*th
        o.paste(im,(x,y)); t=lab or str(f); w=int(d.textlength(t,font=F(10)))+5
        d.rectangle((x,y,x+w,y+12),fill=(0,0,0)); d.text((x+2,y),t,font=F(10),fill=(255,220,120))
    assert W*H<=1150000,(out,W,H,W*H)
    o.save('/home/user/workspace/scratch/C/'+out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
