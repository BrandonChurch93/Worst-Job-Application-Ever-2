from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
W,H,L=370,208,18
tiles=[('n0-f9020','9020 BEFORE (sky eecc7946): plates past the rim, top right'),('n1-f9020','9020 AFTER (sky 912ec90c): plates sunk'),
       ('n0-f9063','9063 BEFORE: dark boxes with pale edges, right'),('n1-f9063','9063 AFTER: far ground only past the rim'),
       ('n0-f9150','9150 BEFORE'),('n1-f9150','9150 AFTER: no rim here, plates stay (low lens)'),
       ('n0-f9180','9180 BEFORE: arrow behind the pillar'),('n1-f9180','9180 AFTER: rim on slab edges; arrow still hidden'),
       ('n0-f9195','9195 BEFORE'),('n1-f9195','9195 AFTER: cool edges on the slabs at right'),
       ('n0-f9354','9354 BEFORE: arrow white in the beam'),('n1-f9354','9354 AFTER: hardly any change')]
im=Image.new('RGB',(4*W,3*(H+L)+16),(12,12,14)); d=ImageDraw.Draw(im)
for i,(n,t) in enumerate(tiles):
    x=(i%4)*W; y=(i//4)*(H+L)
    im.paste(Image.open('/tmp/sess/K/%s.png'%n).convert('RGB').resize((W,H),Image.LANCZOS),(x,y+L))
    d.text((x+3,y+3),t,fill=(235,235,235),font=F)
d.text((4,3*(H+L)+2),'All twelve drawn on a local join 8c7fcf48 (never pushed): camera 5b464c57 + arena dd55244b + boss 42777e08 + the sky head named on the tile. Film frames on the tiles.',fill=(235,235,235),font=F)
im.save('/tmp/sess/send/r2-rim-skirt.png'); print(im.size, im.size[0]*im.size[1]/1e6)
