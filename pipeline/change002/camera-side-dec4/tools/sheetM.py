from PIL import Image, ImageDraw
W=1080
def row(fs,cols,y,S,d):
    w=W//cols; h=w*9//16
    for i,(f,lab) in enumerate(fs):
        im=Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS)
        x=(i%cols)*w; yy=y+(i//cols)*(h+16)
        S.paste(im,(x,yy+16)); d.text((x+3,yy+2),lab,fill=(255,255,255))
    return y+((len(fs)+cols-1)//cols)*(h+16)
S=Image.new('RGB',(W,1100),(20,20,20)); d=ImageDraw.Draw(S)
y=row([('x5/f009835.png','9835 wide, turned'),('x5/f009836.png','9836'),('x5/f009837.png','9837'),('x1keep/f009838.png','9838 FIRE'),('x1keep/f009839.png','9839'),('x1keep/f009840.png','9840')],6,0,S,d)
y=row([('x1keep/f009896.png','9896 ROOM'),('x1keep/f009950.png','9950 HIT'),('x1keep/f010000.png','10000 APART')],3,y,S,d)
y=row([('x1keep/f0%d.png'%n,'%d RISE'%n) for n in range(10036,10084,3)],4,y,S,d)
S=S.crop((0,0,W,y)); S.save('sheetM.png'); print(S.size,S.size[0]*S.size[1]/1e6)
