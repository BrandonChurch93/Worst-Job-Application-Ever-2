# stump.py : ONE sheet for the stump proof. Big tiles (the director's nine) 3 a row, then the seven round 12200 small in one row.
import sys,os,json
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; boxes=json.load(open(sys.argv[2])) if len(sys.argv)>2 else {}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
big=[(11575,'/tmp/fl/p7st2/rv'),(11576,'/tmp/fl/p7st2/rv'),(12146,'/tmp/fl/p7st/rv'),(12147,'/tmp/fl/p7st/rv'),(12818,'/tmp/fl/p7st2/rv'),(12819,'/tmp/fl/p7st2/rv'),(12825,'/tmp/fl/p7st2/rv'),(12826,'/tmp/fl/p7st2/rv'),(12827,'/tmp/fl/p7st2/rv')]
small=[12194,12197,12199,12200,12201,12203,12206]
names=json.load(open('/tmp/r10/p6/stump-names.json'))
lab=22; gap=4; bw,bh=400,225; sw,sh_=170,96; foot=json.load(open('/tmp/r10/p6/stump-foot.json'))
W=3*bw+2*gap; H=3*(lab+bh)+3*gap+(lab+sh_)+gap+lab*len(foot)
assert W<=1500 and W*H<=1150000,(W,H,W*H)
S=Image.new('RGB',(W,H),(20,20,20)); dr=ImageDraw.Draw(S)
def tile(n,d,w,h):
    im=Image.open(f'{d}/f0{n}.png').convert('RGB'); d2=ImageDraw.Draw(im)
    for (x0,y0,x1,y1) in boxes.get(str(n),[]):
        # corner ticks only, so nothing of the picture inside the box is covered
        L=min(26,max(8,(x1-x0)//2)); c=(255,255,0)
        for (cx,cy,dx,dy) in ((x0,y0,1,1),(x1,y0,-1,1),(x0,y1,1,-1),(x1,y1,-1,-1)):
            d2.line([(cx,cy),(cx+dx*L,cy)],fill=c,width=3); d2.line([(cx,cy),(cx,cy+dy*L)],fill=c,width=3)
    return im.resize((w,h),Image.LANCZOS)
for i,(n,d) in enumerate(big):
    x=(i%3)*(bw+gap); y=(i//3)*(lab+bh+gap); l=names[str(n)]
    assert dr.textlength(l,font=font)<=bw-4,(l,)
    dr.text((x+3,y+2),l,fill=(235,235,235),font=font); S.paste(tile(n,d,bw,bh),(x,y+lab))
y=3*(lab+bh+gap)
for i,n in enumerate(small):
    x=i*(sw+gap); dr.text((x+3,y+2),str(n),fill=(235,235,235),font=font); S.paste(tile(n,'/tmp/fl/p7st/rv',sw,sh_),(x,y+lab))
y+=lab+sh_+gap
for i,t in enumerate(foot):
    assert dr.textlength(t,font=font)<=W-6,(t,dr.textlength(t,font=font)); dr.text((3,y+2+i*lab),t,fill=(235,235,235),font=font)
S.save(out,optimize=True); print(out,S.size,S.size[0]*S.size[1],os.path.getsize(out))
