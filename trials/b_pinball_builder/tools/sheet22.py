from PIL import Image, ImageDraw
LAB=16
def lab(im,text):
    t=Image.new('RGB',(im.width,im.height+LAB),(20,20,22)); t.paste(im,(0,LAB)); ImageDraw.Draw(t).text((3,2),text,fill=(235,235,235)); return t
def crop(p,c,w,h):
    im=Image.open(p).convert('RGB'); x,y=c
    return im.crop((x-w//2,y-h//2,x-w//2+w,y-h//2+h))
rows=[[lab(crop('/tmp/hd-rev7/rev-20.90.png',(439,546),360,360),'20.90 s, review setting, 8 samples'),lab(crop('/tmp/hd-fin7/fin-20.90.png',(439,546),360,360),'20.90 s, final setting, 24 samples'),lab(crop('/tmp/hd-rev7/rev-21.00.png',(994,570),360,360),'21.00 s, review setting, 8 samples')],
[lab(crop('/tmp/hd-fin7/fin-21.00.png',(994,570),360,360),'21.00 s, final setting, 24 samples'),lab(crop('/tmp/clip-review/0030.png',(497,285),240,360),'flight 21.00 s, lamp 1 (before)'),lab(crop('/tmp/pv-fine5/fine-21.00.png',(497,285),240,360),'lamp 0.5 (699daeb5)'),lab(crop('/tmp/pv-fine7/fine-21.00.png',(497,285),240,360),'lamp 0.7 (now)')]]
H=sum(max(t.height for t in r) for r in rows)
s=Image.new('RGB',(1080,H),(20,20,22)); y=0
for r in rows:
    x=0
    for t in r: s.paste(t,(x,y)); x+=t.width
    y+=max(t.height for t in r)
print(s.size, s.width*s.height/1e6)
s.save('/tmp/pinball-p22.jpg',quality=93)
