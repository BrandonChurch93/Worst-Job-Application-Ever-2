import sys
from PIL import Image, ImageDraw, ImageFont
above, low, out = sys.argv[1], sys.argv[2], sys.argv[3]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
W=Image.new('RGB',(1280,840),(0,0,0)); d=ImageDraw.Draw(W)
def tag(x,y,t):
    w=d.textlength(t,font=font); d.rectangle((x,y,x+w+8,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font,fill=(255,255,255))
for i,f in enumerate([8030,8184,8260,9063,9160,9400]):
    x,y=(i%3)*427,(i//3)*240
    W.paste(Image.open(f'{above}/f{f}.png').resize((426,240),Image.LANCZOS),(x,y)); tag(x+2,y+220,f'AFTER  from above  film frame {f}')
rows={8184:'hit1',9063:'among-hits',8260:'slam (wide)',9400:'beams-wide'}
for i,f in enumerate([8184,8260,9063,9400]):
    x,y=i*320,480
    W.paste(Image.open(f'{low}/f{f}.png').resize((320,180),Image.LANCZOS),(x,y)); tag(x+2,y+160,f'AFTER {f} camera row "{rows[f]}"')
b9=Image.open('before/f9160.png'); a9=Image.open(f'{above}/f9160.png'); b8=Image.open('before/f8184.png'); a8=Image.open(f'{above}/f8184.png')
cr=(600,10,920,190); tr=(20,20,340,200)
for i,(im,bx,t) in enumerate([(b9,cr,'BEFORE 9160 craters, real size'),(a9,cr,'AFTER 9160 craters, real size'),(b8,tr,'BEFORE 8184 trench by day, real size'),(a8,tr,'AFTER 8184 trench by day, real size')]):
    x,y=i*320,660
    W.paste(im.crop(bx),(x,y)); tag(x+2,y+160,t)
W.save(out); print(W.size, W.size[0]*W.size[1]/1e6)
