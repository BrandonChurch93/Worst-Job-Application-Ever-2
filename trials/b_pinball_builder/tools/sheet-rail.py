from PIL import Image, ImageDraw, ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1=ImageFont.truetype(FB,12); f2=ImageFont.truetype(F,13)
head=['Second rail ride, 6690 to 6711. Whole frames 250 px wide; bottom row cuts at half size. All at the DRAFT setting (2 samples a frame, so a moving wire shows twice).',
      'Row 1 AS IT STANDS (fe2c92df): cut to the street view at 6690, ball at the top edge. Row 2 TRIAL (in no commit): the lens stays behind the ball to 6711, cut to the street view at 6712.']
HEAD=6+17*len(head); TW,TH=250,141; LH=16
rows=[('r0-d',[6696,6698,6700,6702,6704,6706],'AS IT STANDS street view',(255,150,120)),
      (None,[('m6-d',6690),('m5-d',6696),('m5-d',6700),('m6-d',6705),('m6-d',6709),('m6-d',6711)],'TRIAL rail view',(140,255,160))]
CH=330
S=Image.new('RGB',(1500,HEAD+2*(TH+LH)+CH+LH),(18,18,18)); d=ImageDraw.Draw(S)
for i,l in enumerate(head): d.text((4,3+i*17),l,font=f2,fill=(235,235,235))
def path(dr,f): return '/tmp/%s/ab-%.2f.png'%(dr,(f-4758)/60+0.0001)
y=HEAD
for dr,fs,lab,col in rows:
    for i,f in enumerate(fs):
        if dr is None: dd,ff=f
        else: dd,ff=dr,f
        im=Image.open(path(dd,ff)).convert('RGB').resize((TW-2,TH),Image.LANCZOS); S.paste(im,(i*TW,y))
        t=f'{ff} {lab}' + (', street view' if ff>=6712 and lab=='TRIAL' else (', rail view' if lab=='TRIAL' else ''))
        d.text((i*TW+2,y+TH+1),t,font=f1,fill=col)
    y+=TH+LH
for i,(f,cx,cy) in enumerate([(6701,1019,414),(6702,1040,438),(6703,1082,516)]):
    im=Image.open(path('m5-d',f)).convert('RGB')
    x0=min(max(cx-500,0),1920-1000); y0=min(max(cy-330,0),1080-660)
    S.paste(im.crop((x0,y0,x0+1000,y0+660)).resize((498,CH),Image.LANCZOS),(i*500,y))
    d.text((i*500+2,y+CH+1),f'{f} TRIAL rail view, half-size cut; ball middle {cx},{cy}, radius about 155',font=f1,fill=(140,255,160))
S.save('/tmp/sheet-rail.png'); print(S.size,S.size[0]*S.size[1])
