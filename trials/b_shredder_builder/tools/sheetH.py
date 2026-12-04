from PIL import Image, ImageDraw, ImageFont
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
BG=(27,27,29); INK=(236,231,221); WARN=(255,170,90); CAP=(205,200,190); TAG=(255,220,120)
S='/home/user/workspace/wjae/out/work/seq/frame-%06d-hd-draft.png'
NOW='/home/user/workspace/scratch/keep/now/frame-%06d-hd-draft.png'
OUT='/home/user/workspace/scratch/H/'
def wrap(t,W,fs):
    m=ImageDraw.Draw(Image.new('RGB',(8,8))); lines=[]; cur=''
    for w in t.split(' '):
        if cur and m.textlength(cur+' '+w,font=F(fs))>W-10: lines.append(cur); cur=w
        else: cur=(cur+' '+w) if cur else w
    lines.append(cur); return lines
def tag(d,x,y,t):
    w=int(d.textlength(t,font=F(10)))+5
    d.rectangle((x,y,x+w,y+12),fill=(0,0,0)); d.text((x+2,y),t,font=F(10),fill=TAG)
def headlines(head,W,fs):
    hl=[]
    for t,c in head: hl+=[(l,c) for l in wrap(t,W,fs)]
    return hl
def grid(out,cells,tw,th,cols,head,fs=10,lh=13,cl=2):
    W=cols*tw; hl=headlines(head,W,fs)
    y0=len(hl)*lh+8; ch=cl*12+4; nr=(len(cells)+cols-1)//cols; H=y0+nr*(th+ch)
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*lh+4),t,font=F(fs),fill=c)
    for i,(f,lab,cap) in enumerate(cells):
        im=Image.open(S%f).convert('RGB').resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=y0+(i//cols)*(th+ch); o.paste(im,(x,y)); tag(d,x,y,lab)
        ls=wrap(cap,tw,9); assert len(ls)<=cl,(f,len(ls))
        for j,l in enumerate(ls): d.text((x+4,y+th+2+j*12),l,font=F(9),fill=CAP)
    assert W*H<=1150000,(W,H,W*H)
    o.save(OUT+out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
def beside(out,f,him,mouth,himNow,head,notes,fs=10,lh=13):
    # new whole at 960; right column: real-size cuts of him and the mouth (340 x 268); below: now at 480 with a real-size cut of him as now, and notes
    W=960+340; hl=headlines(head,W,fs); y0=len(hl)*lh+8
    H=y0+540+4+270
    o=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(o)
    for i,(t,c) in enumerate(hl): d.text((6,i*lh+4),t,font=F(fs),fill=c)
    new=Image.open(S%f).convert('RGB'); now=Image.open(NOW%f).convert('RGB')
    o.paste(new.resize((960,540),Image.LANCZOS),(0,y0)); tag(d,0,y0,'%d NEW (trial), whole, at 960'%f)
    def cut(im,c,w=340,h=268):
        x=min(max(0,c[0]-w//2),1920-w); y=min(max(0,c[1]-h//2),1080-h); return im.crop((x,y,x+w,y+h))
    o.paste(cut(new,him),(960,y0)); tag(d,960,y0,'NEW: him, real size (1920)')
    o.paste(cut(new,mouth),(960,y0+272)); tag(d,960,y0+272,'NEW: the mouth, real size (1920)')
    y1=y0+544
    o.paste(now.resize((480,270),Image.LANCZOS),(0,y1)); tag(d,0,y1,'%d AS NOW (c73385a2), whole, at 480'%f)
    o.paste(cut(now,himNow,300,270),(480,y1)); tag(d,480,y1,'AS NOW: him, real size')
    x=786; yy=y1+4
    for t,c in notes:
        for l in wrap(t,W-x,9):
            d.text((x+4,yy),l,font=F(9),fill=c); yy+=12
        yy+=4
    assert yy<=H,(yy,H)
    assert W*H<=1150000,(W,H,W*H)
    o.save(OUT+out,optimize=True); print(out,W,H,round(W*H/1e6,3),'MP')
