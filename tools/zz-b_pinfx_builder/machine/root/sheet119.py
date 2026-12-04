from PIL import Image, ImageDraw, ImageFont
import json
b='/home/user/workspace/'
B=b+'pin741/out/work/pinfx/rlA/'; A=b+'pin741/out/work/pinfx/rlB/'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
wh=(255,255,255)
def cut(p,f,w,h,up):
    j=json.load(open(A+'%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    x0=min(max(0,x-w//2),1920-w); y0=min(max(0,y-up),1080-h)
    return Image.open(p+'%d.png'%f).convert('RGB').crop((x0,y0,x0+w,y0+h))
# the critic's five: whole frame at half size over the cut at real size, AFTER; BEFORE cut beside it
for f in (6540,6544,6548,6552,6556):
    W=Image.new('RGB',(960,1150),(18,18,18)); d=ImageDraw.Draw(W)
    d.text((4,3),'film %d | AFTER (71381f5b + this change, not committed) | whole frame at half size'%f,fill=wh,font=font)
    W.paste(Image.open(A+'%d.png'%f).convert('RGB').resize((960,540),Image.LANCZOS),(0,24))
    d.text((4,567),'film %d | BEFORE (71381f5b) | real size'%f,fill=wh,font=font)
    d.text((484,567),'film %d | AFTER | real size'%f,fill=wh,font=font)
    W.paste(cut(B,f,476,560,190),(0,588)); W.paste(cut(A,f,476,560,190),(484,588))
    out=b+'repo/out/work/sheets/pinfx-rail119-%d.png'%f; W.save(out); print(out,W.size,W.size[0]*W.size[1]/1e6)
# the Builder's two: 6546 and 6550 at real size, before and after
for f in (6546,6550):
    W=Image.new('RGB',(1488,624),(18,18,18)); d=ImageDraw.Draw(W)
    d.text((4,3),'film %d | BEFORE (71381f5b: the wire fire as on sheet 113b) | real size'%f,fill=wh,font=font)
    d.text((752,3),'film %d | AFTER (+ this change, not committed) | real size'%f,fill=wh,font=font)
    W.paste(cut(B,f,740,600,220),(0,24)); W.paste(cut(A,f,740,600,220),(748,24))
    out=b+'repo/out/work/sheets/pinfx-rail119-pair-%d.png'%f; W.save(out); print(out,W.size,W.size[0]*W.size[1]/1e6)
W=Image.new('RGB',(1400,812),(18,18,18)); d=ImageDraw.Draw(W)
d.text((4,3),'film 6546 | AFTER | whole frame at 1400 by 788 (film size is 1920 by 1080; a sheet may hold 1.15 megapixels)',fill=wh,font=font)
W.paste(Image.open(A+'6546.png').convert('RGB').resize((1400,788),Image.LANCZOS),(0,24))
out=b+'repo/out/work/sheets/pinfx-rail119-whole-6546.png'; W.save(out); print(out,W.size,W.size[0]*W.size[1]/1e6)
