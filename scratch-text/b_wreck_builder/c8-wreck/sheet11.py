from PIL import Image, ImageDraw, ImageFont
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12)
except Exception: F=ImageFont.load_default()
W=Image.new('RGB',(1280,840),(18,18,18)); d=ImageDraw.Draw(W)
def lab(x,y,t):
    w=d.textlength(t,font=F); d.rectangle((x,y,x+w+8,y+16),fill=(0,0,0)); d.text((x+4,y+1),t,font=F,fill=(255,235,90))
H='93bc377b'
def whole(f,n,x,y,note=''):
    W.paste(Image.open(f'low32/f{f}.png').convert('RGB').resize((426,240),Image.LANCZOS),(x,y)); lab(x+2,y+2,f'{f} row "{n}"'); lab(x+2,y+222,H+note)
whole(8184,'hit1',0,0,' whole')
# cuts at the film's real size: the draft is half size, so a cut is doubled
c=Image.open('low32/f8184.png').convert('RGB').crop((40,60,253,180)).resize((426,240),Image.LANCZOS); W.paste(c,(427,0)); lab(429,2,'8184 cut at real size (1920 frame px 80,120 to 506,360)'); lab(429,222,H)
c=Image.open('low32/f8380.png').convert('RGB').crop((500,245,713,365)).resize((426,240),Image.LANCZOS); W.paste(c,(854,0)); lab(856,2,'8380 row "crawl", rail cut at real size (1000,490 to 1426,730)'); lab(856,222,H)
whole(9150,'change',0,240); whole(9160,'change',427,240); whole(9180,'change-run',854,240)
whole(9340,'beams',0,480,': the dark face is not drawn in src/arena')
whole(8380,'crawl',427,480,' whole')
A=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB'); s=A.size[0]/1920
a=A.crop((int(1090*s),int(430*s),int(1570*s),int(670*s))).resize((352,176),Image.LANCZOS)
m=Image.open('v32/f8400.png').convert('RGB').crop((225,300,345,540)).rotate(90,expand=True).resize((352,176),Image.LANCZOS)
W.paste(a,(854,480)); lab(856,482,'APPROVED 1090,430 to 1570,670'); 
W.paste(m,(854,660)); lab(856,662,'MINE '+H+' 8400 from above, same scale')
# the pair again, larger, one scale
a2=A.crop((int(1090*s),int(430*s),int(1570*s),int(670*s))).resize((352,176),Image.LANCZOS)
W.save('sheet11.png'); print(W.size, W.size[0]*W.size[1]/1e6)
