from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); B=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); S=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11); S2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
def sheet(out, head, tiles, TW, TH, cols, lab=2, notes=None):
    W=TW*cols; rows=(len(tiles)+cols-1)//cols; HH=6+len(head)*16+2; LH=14*lab+2
    im=Image.new('RGB',(W,HH+rows*(LH+TH)+2),(18,18,18)); d=ImageDraw.Draw(im); y=5
    for i,t in enumerate(head):
        f=B if i==0 else F
        assert d.textlength(t,font=f)<W-10,(t,d.textlength(t,font=f)); d.text((5,y),t,font=f,fill=(240,240,240)); y+=16
    for i,(labels,img) in enumerate(tiles):
        x=(i%cols)*TW; yy=HH+(i//cols)*(LH+TH)
        for j,t in enumerate(labels):
            f=S if j==0 else S2
            assert d.textlength(t,font=f)<TW-6,(t,d.textlength(t,font=f)); d.text((x+4,yy+1+j*14),t,font=f,fill=(255,220,120) if j==0 else (225,225,225))
        if img is not None:
            if isinstance(img,str): img=Image.open(img).convert('RGB')
            if img.size!=(TW,TH): img=img.resize((TW,TH),Image.LANCZOS)
            im.paste(img,(x,yy+LH))
    im.save(out); print(out, im.size, round(im.size[0]*im.size[1]/1e6,3))
    assert im.size[0]<=1400 and im.size[1]<=1400 and im.size[0]*im.size[1]<=1150000
    return im
