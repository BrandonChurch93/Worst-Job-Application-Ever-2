from PIL import Image, ImageDraw, ImageFont
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
except Exception: F=ImageFont.load_default()
W=Image.new('RGB',(1280,860),(18,18,18)); d=ImageDraw.Draw(W)
def lab(x,y,t):
    w=d.textlength(t,font=F); d.rectangle((x,y,x+w+8,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=F,fill=(255,235,90))
tiles=[(8184,'hit1','arrow ~105 px'),(8252,'slam-ring','arrow ~210 px'),(8300,'hit2','arrow ~190 px'),(8380,'crawl','arrow ~140 px'),(8540,'hold','arrow ~115 px'),(8760,'power','arrow figure ~150 px'),(9063,'among-hits','arrow ~48 px'),(9400,'beams-side','arrow ~130 px')]
for i,(f,n,a) in enumerate(tiles):
    x,y=(i%4)*320,(i//4)*180
    W.paste(Image.open(f'low8/f{f}.png').convert('RGB').resize((320,180),Image.LANCZOS),(x,y))
    lab(x+2,y+2,f'{f} row "{n}"'); lab(x+2,y+162,a)
# trench: approved crop | mine (above, frame 8260)
A=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB'); s=A.size[0]/1920
a=A.crop((int(1090*s),int(430*s),int(1570*s),int(670*s))).resize((640,320),Image.LANCZOS)
W.paste(a,(0,360)); lab(2,362,'APPROVED picture, page px 1090,430 to 1570,670')
m=Image.open('v21/f8260.png').convert('RGB').crop((130,400,370,520)).resize((640,320),Image.LANCZOS)
W.paste(m,(640,360)); lab(642,362,'MINE b5f18b75, frame 8260 from above (rows off, scratch), page px 260,800-740,1040')
# ownership pairs
for i,(dn,f,t) in enumerate((('low7',9400,'9400 beams-side, with my wounds (b5f18b75)'),('low7off',9400,'9400, my wounds switched off'),('low7',9530,'9530 volley-hits, mine on: arrow not found'),('low7off',9530,'9530, my wounds off: arrow not found'))):
    x=i*320; W.paste(Image.open(f'{dn}/f{f}.png').convert('RGB').resize((320,180),Image.LANCZOS),(x,680)); lab(x+2,682,t)
W.save('sheet7.png'); print(W.size, W.size[0]*W.size[1]/1e6)
