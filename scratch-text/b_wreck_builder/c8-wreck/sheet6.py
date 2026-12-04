from PIL import Image, ImageDraw, ImageFont
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
W=Image.new('RGB',(1280,860),(0,0,0)); d=ImageDraw.Draw(W)
def tag(x,y,t):
    w=d.textlength(t,font=font); d.rectangle((x,y,x+w+8,y+18),fill=(0,0,0)); d.text((x+4,y+2),t,font=font,fill=(255,255,255))
A='v19'; L='low6'
top=[(A,8260,'from above  film frame 8260'),(L,8260,'film frame 8260  camera row "slam" (wide)'),(L,9063,'film frame 9063  camera row "among-hits"'),(L,9400,'film frame 9400  camera row "beams-wide"'),(L,9530,'film frame 9530  camera row "volley-hits"'),(A,9620,'from above  film frame 9620 (after the fall)')]
for i,(k,f,t) in enumerate(top):
    x,y=(i%3)*427,(i//3)*240
    W.paste(Image.open(f'{k}/f{f}.png').resize((426,240),Image.LANCZOS),(x,y)); tag(x+2,y+220,t)
close=[(A,8260,(250,90,350,146),'8260 above, close: hot cut face'),(L,8260,(260,215,580,395),'8260 "slam", close: plates'),(L,9530,(60,255,220,345),'9530 "volley-hits", close: arrow'),(A,9400,(620,205,780,295),'9400 above, close: arrow at (1400,500)')]
for i,(k,f,box,t) in enumerate(close):
    x,y=i*320,480
    W.paste(Image.open(f'{k}/f{f}.png').crop(box).resize((320,180),Image.LANCZOS),(x,y)); tag(x+2,y+160,t)
P=Image.open('/home/user/workspace/wja-scratch/c8/wreck-wt/references/approved-002/boss-arena-after-the-cannon.png').convert('RGB'); s=P.size[0]/1920
W.paste(P.crop(tuple(int(v*s) for v in (1090,470,1570,620))).resize((640,200),Image.LANCZOS),(0,660)); tag(2,840,'APPROVED picture, page px 1090,470 to 1570,620')
M=Image.open(f'{A}/f8260.png')
W.paste(M.crop((130,420,370,495)).resize((640,200),Image.LANCZOS),(640,660)); tag(642,840,'MINE, real trench, frame 8260 above, page px 260,840 to 740,990, same scale')
W.save('sheet6.png'); print(W.size)
