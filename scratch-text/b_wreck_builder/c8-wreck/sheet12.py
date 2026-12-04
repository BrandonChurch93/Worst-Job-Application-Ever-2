import sys
from PIL import Image, ImageDraw, ImageFont
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
except Exception: F=ImageFont.load_default()
H=sys.argv[1] if len(sys.argv)>1 else 'draft'
W=Image.new('RGB',(1440,790),(18,18,18)); d=ImageDraw.Draw(W)
def lab(x,y,t):
    w=d.textlength(t,font=F); d.rectangle((x,y,x+w+8,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=F,fill=(255,235,90))
f=lambda n,dr='low36': Image.open(f'{dr}/f{n}.png').convert('RGB')
def whole(n,row,x,y,w=480,h=270):
    W.paste(f(n).resize((w,h),Image.LANCZOS),(x,y)); lab(x+2,y+2,f'{n} row "{row}" whole'); lab(x+2,y+h-18,H)
whole(8184,'hit1',0,0); whole(8190,'hit1',480,0); whole(8196,'hit1',960,0)
# cuts at the film's real size: the draft is half size, so a cut is doubled
W.paste(f(8190).crop((0,180,240,315)).resize((480,270),Image.LANCZOS),(0,270)); lab(2,272,'8190 cut at real size (1920 frame 0,360 to 480,630)'); lab(2,522,H)
whole(8380,'crawl',480,270)
W.paste(f(9160).crop((490,330,730,465)).resize((480,270),Image.LANCZOS),(960,270)); lab(962,272,'9160 row "change" cut at real size (980,660 to 1460,930)'); lab(962,522,H)
A=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB'); s=A.size[0]/1920
W.paste(A.crop((int(1090*s),int(430*s),int(1570*s),int(670*s))).resize((480,240),Image.LANCZOS),(0,545)); lab(2,547,'his approved picture, page px 1090,430 to 1570,670')
W.paste(f(8400,'v35').crop((225,300,345,540)).rotate(90,expand=True).resize((480,240),Image.LANCZOS),(480,545)); lab(482,547,'mine from above at 8400, same scale (turned 90)'); lab(482,767,H)
W.paste(f(8762).resize((427,240),Image.LANCZOS),(986,545)); lab(988,547,'8762 row "power" whole, after the gold burst'); lab(962,767,H)
W.save('sheet12.png'); print(W.size, W.size[0]*W.size[1]/1e6)
