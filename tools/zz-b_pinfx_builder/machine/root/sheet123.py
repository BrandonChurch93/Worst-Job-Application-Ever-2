from PIL import Image, ImageDraw, ImageFont
import json, sys
b='/home/user/workspace/'
P=b+'pin741/out/work/pinfx/'
B=P+'rl119/'; A=P+sys.argv[1]+'/'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
wh=(255,255,255)
def cut(p,f,w,h,up,ref=None):
    j=json.load(open((ref or A)+'%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
    x0=min(max(0,x-w//2),1920-w); y0=min(max(0,y-up),1080-h)
    return Image.open(p+'%d.png'%f).convert('RGB').crop((x0,y0,x0+w,y0+h))
outs=[]
for f in (6544,6548,6552,6556):
    W=Image.new('RGB',(960,1150),(18,18,18)); d=ImageDraw.Draw(W)
    d.text((4,3),'film %d | AFTER (c170481e + this change, not committed) | whole frame at half size'%f,fill=wh,font=font)
    W.paste(Image.open(A+'%d.png'%f).convert('RGB').resize((960,540),Image.LANCZOS),(0,24))
    d.text((4,567),'film %d | BEFORE (c170481e, sheet 119) | real size'%f,fill=wh,font=font)
    d.text((484,567),'film %d | AFTER | real size'%f,fill=wh,font=font)
    W.paste(cut(B,f,476,560,190),(0,588)); W.paste(cut(A,f,476,560,190),(484,588))
    out=b+'repo/out/work/sheets/pinfx-rail123-%d.png'%f; W.save(out); outs.append((out,W.size))
# the cream fan at 6548
W=Image.new('RGB',(1418,524),(18,18,18)); d=ImageDraw.Draw(W)
for i,(n,t) in enumerate((('off','film 6548 | all my effects OFF | real size'),('rl119','film 6548 | c170481e: the cream fan | real size'),(sys.argv[1],'film 6548 | now: my corona off on the wire | real size'))):
    d.text((4+i*474,3),t,fill=wh,font=font)
    W.paste(Image.open(P+n+'/6548.png').convert('RGB').crop((560,0,1030,500)),(i*474,24))
out=b+'repo/out/work/sheets/pinfx-rail123-fan-6548.png'; W.save(out); outs.append((out,W.size))
# the pale ring at the stand
W=Image.new('RGB',(1408,584),(18,18,18)); d=ImageDraw.Draw(W)
for i,(n,t) in enumerate((('off','film 6910 | all my effects OFF: the pale ring is there | real size'),('trCorona','film 6910 | 71381f5b with my corona off | real size'))):
    d.text((4+i*708,3),t,fill=wh,font=font)
    W.paste(cut(P+n+'/',6910,700,560,280,P+'stA/'),(i*708,24))
out=b+'repo/out/work/sheets/pinfx-rail123-ring-6910.png'; W.save(out); outs.append((out,W.size))
for o,s in outs: print(o,s,round(s[0]*s[1]/1e6,3))
