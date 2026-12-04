from PIL import Image, ImageDraw, ImageFont
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
except Exception: F=ImageFont.load_default()
W=Image.new('RGB',(1280,800),(18,18,18)); d=ImageDraw.Draw(W)
def lab(x,y,t):
    w=d.textlength(t,font=F); d.rectangle((x,y,x+w+8,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=F,fill=(255,235,90))
H='0ba78b28'
tiles=[('low22',8184,'hit1',H),('low22',8380,'crawl',H),('low21',8750,'power',H+' (camera 5b464c57): pane.0 is down'),('low21',8800,'power-near',H),('low21',9150,'change',H+': ground not yet cleared'),('low21',9180,'change-run',H+': not yet cleared')]
for i,(dn,f,n,hd) in enumerate(tiles):
    x,y=(i%3)*427,(i//3)*240
    W.paste(Image.open(f'{dn}/f{f}.png').convert('RGB').resize((426,240),Image.LANCZOS),(x,y)); lab(x+2,y+2,f'{f} row "{n}"'); lab(x+2,y+222,hd)
A=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB'); s=A.size[0]/1920
a=A.crop((int(1090*s),int(430*s),int(1570*s),int(670*s))).resize((640,320),Image.LANCZOS)
W.paste(a,(0,480)); lab(2,482,'APPROVED picture, page px 1090,430 to 1570,670')
m=Image.open('v28/f8400.png').convert('RGB').crop((225,300,345,540)).rotate(90,expand=True).resize((640,320),Image.LANCZOS)
W.paste(m,(640,480)); lab(642,482,'MINE 62393f99, frame 8400 from above (rows off), same scale, turned')
W.save('sheet10.png'); print(W.size, W.size[0]*W.size[1]/1e6)
