from PIL import Image, ImageDraw
W=1080; LAB=16
rows=[]
def lab(im,text):
    t=Image.new('RGB',(im.width,im.height+LAB),(20,20,22)); t.paste(im,(0,LAB)); ImageDraw.Draw(t).text((3,2),text,fill=(235,235,235)); return t
def crop(p,c,w,h,scale=1):
    im=Image.open(p).convert('RGB'); x,y=c
    t=im.crop((x-w//2,y-h//2,x-w//2+w,y-h//2+h))
    return t if scale==1 else t.resize((int(w*scale),int(h*scale)),Image.LANCZOS)
cs=[(398,277),(497,285),(560,290)]
r1=[]
for names,d,tag in [(['0029','0030','0031'],'/tmp/clip-review/%s.png','before'),(['fine-20.98','fine-21.00','fine-21.02'],'/tmp/pv-fine5/%s.png','after')]:
    for n,c,t in zip(names,cs,['20.983','21.000','21.017']):
        r1.append(lab(crop(d%n,c,180,180),'%s %s s, 24 samples'%(tag,t)))
rows.append(r1)
rows.append([lab(crop('/tmp/hd-band2/band-20.90.png',(439,546),360,360),'20.90 s review, before (12aae4bf)'),lab(crop('/tmp/hd-heat6/heat-20.90.png',(439,546),360,360),'20.90 s review, after'),lab(crop('/tmp/hd-heat6/heat-21.62.png',(1610,580),360,360),'21.62 s held: band uneven, turning')])
rows.append([lab(crop('/tmp/hd-heat2/heat-20.85.png',(660,640),540,270),'11th strike 20.85 s before (2 samples)'),lab(crop('/tmp/hd-heat6/heat-20.85.png',(660,640),540,270),'11th strike 20.85 s after (8 samples)')])
r4=[]
for n,t in [('22.10','43 at 22.075'),('22.23','44 at 22.208'),('22.35','45 at 22.337'),('22.48','46 at 22.462')]:
    im=Image.open('/tmp/pv-last2/last-%s.png'%n).convert('RGB').resize((270,152),Image.LANCZOS)
    r4.append(lab(im,'crossing %s s, heat 1.00'%t))
rows.append(r4)
H=sum(max(t.height for t in r) for r in rows)
s=Image.new('RGB',(W,H),(20,20,22)); y=0
for r in rows:
    x=0
    for t in r: s.paste(t,(x,y)); x+=t.width
    y+=max(t.height for t in r)
print(s.size, s.width*s.height/1e6)
s.save('/tmp/pinball-p21.jpg',quality=92)
