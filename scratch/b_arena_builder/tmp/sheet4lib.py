from PIL import Image, ImageDraw, ImageFont
D='/home/user/workspace/wjae/out/work/seq/frame-00%d-hd-draft.png'
def font(n):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        try: return ImageFont.truetype(p,n)
        except Exception: pass
    return ImageFont.load_default()
def sheet(name, heading, tiles, cols=2, tw=700, th=394):
    rows=(len(tiles)+cols-1)//cols
    W=cols*tw; H=30+rows*th
    s=Image.new('RGB',(W,H),(16,16,18)); d=ImageDraw.Draw(s)
    d.text((8,6),heading,font=font(14),fill=(240,240,240))
    for i,(f,label,crop) in enumerate(tiles):
        im=Image.open(D%f if isinstance(f,int) else f).convert('RGB')
        if crop: im=im.crop(crop)
        im=im.resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=30+(i//cols)*th
        s.paste(im,(x,y))
        d.rectangle((x,y+th-20,x+tw,y+th),fill=(0,0,0))
        d.text((x+5,y+th-18),label,font=font(12),fill=(255,220,150))
    s.save(name,optimize=True)
    print(name,s.size,round(s.size[0]*s.size[1]/1e6,2))
