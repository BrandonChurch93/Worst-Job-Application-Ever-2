from PIL import Image, ImageDraw, ImageFont
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
except Exception: F=ImageFont.load_default()
W=Image.new('RGB',(1280,800),(18,18,18)); d=ImageDraw.Draw(W)
def lab(x,y,t):
    w=d.textlength(t,font=F); d.rectangle((x,y,x+w+8,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=F,fill=(255,235,90))
tiles=[('low11',8184,'hit1'),('low12',8252,'slam-ring'),('low13',8300,'hit2'),('low12',8380,'crawl'),('low13',8540,'hold')]
for i,(dn,f,n) in enumerate(tiles):
    x,y=(i%3)*427,(i//3)*240
    W.paste(Image.open(f'{dn}/f{f}.png').convert('RGB').resize((426,240),Image.LANCZOS),(x,y)); lab(x+2,y+2,f'{f} row "{n}"')
on=Image.open('v23/f9063.png').convert('RGB').resize((426,240),Image.LANCZOS); off=Image.open('v23off/f9063.png').convert('RGB').resize((426,240),Image.LANCZOS)
W.paste(on.crop((0,0,213,240)),(854,240)); W.paste(off.crop((213,0,426,240)),(1067,240)); lab(856,242,'9063 above: wounds ON'); lab(1069,242,'right half: wounds OFF'); lab(856,462,'yellow jets stay with mine off')
A=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB'); s=A.size[0]/1920
a=A.crop((int(1090*s),int(430*s),int(1570*s),int(670*s))).resize((640,320),Image.LANCZOS)
W.paste(a,(0,480)); lab(2,482,'APPROVED picture, page px 1090,430 to 1570,670')
m=Image.open('v24/f8400.png').convert('RGB').crop((225,300,345,540)).rotate(90,expand=True).resize((640,320),Image.LANCZOS)
W.paste(m,(640,480)); lab(642,482,'MINE 5121e2b2, frame 8400 from above (rows off), same scale: page px 450,600 to 690,1080, turned')
W.save('sheet8.png'); print(W.size, W.size[0]*W.size[1]/1e6)
