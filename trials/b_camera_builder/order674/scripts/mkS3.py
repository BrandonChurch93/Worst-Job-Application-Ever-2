from PIL import Image, ImageDraw, ImageFont
HB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
LB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
def sheet3(out, head, tiles, tw, th, cols):
    W=tw*cols; HH=30; LH=22; rows=(len(tiles)+cols-1)//cols
    H=HH+rows*(LH+th)+2
    im=Image.new('RGB',(W,H),(18,18,18)); d=ImageDraw.Draw(im)
    assert d.textlength(head,font=HB)<W-10,(head,d.textlength(head,font=HB),W)
    d.text((5,5),head,font=HB,fill=(240,240,240))
    for i,(label,img) in enumerate(tiles):
        x=(i%cols)*tw; y0=HH+(i//cols)*(LH+th)
        assert d.textlength(label,font=LB)<tw-6,(label,d.textlength(label,font=LB))
        d.text((x+4,y0+1),label,font=LB,fill=(255,220,120))
        if img.size!=(tw,th): img=img.resize((tw,th),Image.LANCZOS)
        im.paste(img,(x,y0+LH))
    im.save(out); print(out, im.size, round(im.size[0]*im.size[1]/1e6,3))
    assert im.size[0]<=1400 and im.size[1]<=1400 and im.size[0]*im.size[1]<=1150000
