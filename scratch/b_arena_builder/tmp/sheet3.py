from PIL import Image, ImageDraw, ImageFont
import sys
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
    d.text((8,6),heading,font=font(15),fill=(240,240,240))
    for i,(f,label,crop) in enumerate(tiles):
        im=Image.open(D%f).convert('RGB')
        if crop: im=im.crop(crop)
        im=im.resize((tw,th),Image.LANCZOS)
        x=(i%cols)*tw; y=30+(i//cols)*th
        s.paste(im,(x,y))
        d.rectangle((x,y+th-22,x+tw,y+th),fill=(0,0,0))
        d.text((x+6,y+th-20),label,font=font(13),fill=(255,220,150))
    s.save(name,optimize=True)
    print(name,s.size,s.size[0]*s.size[1]/1e6)
sheet('/tmp/c8s-arena-sheet3a.png','ARENA sheet 3a, DARK ROOM (the sky helper\'s room light as it stands at these frames). Lava at 9250 and 9500 through the camera helper\'s low rows',
 [(9250,'film frame 9250 through the row "belly" (el 10)',None),(9251,'film frame 9251 through the row "change" (el 24)',None),(9500,'film frame 9500 through the row "volley" (el 36)',None),(9501,'film frame 9501 through the row "leg" (el 18)',None)])
sheet('/tmp/c8s-arena-sheet3b.png','ARENA sheet 3b, DARK ROOM. The ring of fire at STAGE2 through the film\'s own row "change": film frames 9108, 9118, 9128, 9138',
 [(9108,'film frame 9108 (STAGE2, the front sets off)',None),(9118,'film frame 9118',None),(9128,'film frame 9128',None),(9138,'film frame 9138',None)])
sheet('/tmp/c8s-arena-sheet3c.png','ARENA sheet 3c, DARK ROOM. The floor as nine bodies at the last volley: what stands rides its slab (pillars, panes, guns)',
 [(9503,'film frame 9503 through the wide row (el 35), whole',None),(9556,'film frame 9556, the film\'s own row "volley-hits"',None),(9503,'9503, cut: the right slab tilted, its two pillars and the pane ride it',(1220,300,1920,694)),(9503,'9503, cut: the left and bottom-left slabs, pillars and broken pane ride them',(0,330,700,724))])
