from PIL import Image, ImageDraw
W=1500
cuts=[('t3-22.77.png',1330,590,6124),('t3-22.80.png',1500,650,6126),('t3-23.17.png',1150,790,6148)]
cw,ch=500,330; sw,sh=int(cw/0.75),int(ch/0.75)
ww,wh=540,304; tw,th=240,135
H=16+ch+16+wh
S=Image.new('RGB',(W,H),(0,0,0)); d=ImageDraw.Draw(S)
for i,(f,cx,cy,fr) in enumerate(cuts):
    src=Image.open('/tmp/t3/'+f).convert('RGB')
    x0=max(0,min(src.width-sw,cx-sw//2)); y0=max(0,min(src.height-sh,cy-sh//2))
    S.paste(src.crop((x0,y0,x0+sw,y0+sh)).resize((cw,ch),Image.LANCZOS),(i*cw,16))
    d.text((i*cw+4,2),'film frame %d  TRIAL (3) halo off, trail with core, storm low, cut 0.75 of real size, REVIEW'%fr,fill=(255,255,255))
y=16+ch
for i,(f,fr) in enumerate([('t3-22.95.png',6135),('t3-23.37.png',6160)]):
    src=Image.open('/tmp/t3/'+f).convert('RGB')
    S.paste(src.resize((ww,wh),Image.LANCZOS),(i*ww,y+16))
    d.text((i*ww+4,y+2),'film frame %d  TRIAL (3)  whole frame, storm low, REVIEW'%fr,fill=(255,255,255))
import glob,os
fs=sorted(glob.glob('/tmp/s1/*.png'))
for i,f in enumerate(fs[:4]):
    src=Image.open(f).convert('RGB')
    fr=4758+round(float(os.path.basename(f).rsplit('-',1)[1][:-4])*60)
    x=2*ww+(i%2)*tw; yy=y+(i//2)*(th+16)
    S.paste(src.resize((tw,th),Image.LANCZOS),(x,yy+16))
    d.text((x+3,yy+2),'%d TAKE steel 0.68 storm low REVIEW'%fr,fill=(255,255,255))
S.save('/tmp/trial3-sheet.png'); print(S.size,S.size[0]*S.size[1]/1e6)
