import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image, ImageDraw
from mkSheet import F,B,S,S2
def sheet2(out, head, bands, lab=2, W=1240):
    HH=6+len(head)*16+2; LH=14*lab+2
    H=HH+sum(((len(ts)+max(1,W//tw)-1)//max(1,W//tw))*(LH+th) for ts,tw,th in bands)+2
    im=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(im); y=5
    for i,t in enumerate(head):
        f=B if i==0 else F
        assert d.textlength(t,font=f)<W-10,(t,d.textlength(t,font=f)); d.text((5,y),t,font=f,fill=(240,240,240)); y+=16
    yy=HH
    for ts,tw,th in bands:
        cols=max(1,W//tw)
        for i,(labels,img) in enumerate(ts):
            x=(i%cols)*tw; y0=yy+(i//cols)*(LH+th)
            for j,t in enumerate(labels):
                f=S if j==0 else S2
                assert d.textlength(t,font=f)<tw-6,(t,d.textlength(t,font=f)); d.text((x+4,y0+1+j*14),t,font=f,fill=(255,220,120) if j==0 else (225,225,225))
            if img.size!=(tw,th): img=img.resize((tw,th),Image.LANCZOS)
            im.paste(img,(x,y0+LH))
        yy+=((len(ts)+cols-1)//cols)*(LH+th)
    im.save(out); print(out, im.size, round(im.size[0]*im.size[1]/1e6,3))
    assert im.size[0]<=1400 and im.size[1]<=1400 and im.size[0]*im.size[1]<=1150000
