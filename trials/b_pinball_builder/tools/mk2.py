import sys,json,os,glob
from PIL import Image,ImageDraw
px=json.loads(open('/tmp/ballpx.txt').read().split('BALLPX ')[1])
d=sys.argv[1]
def im(f):
    t=(f-4758)/60+0.0001
    c=[p for p in glob.glob(d+'/*.png') if 4758+round(float(os.path.basename(p).rsplit('-',1)[1][:-4])*60)==f]
    return Image.open(c[0]).convert('RGB')
def crop(f,w,h):
    I=im(f); x,y,_=px[str(f)]
    x0=max(0,min(I.width-w,x-w//2)); y0=max(0,min(I.height-h,y-h//2))
    return I.crop((x0,y0,x0+w,y0+h))
def sheet(tiles,cols,out):
    w=tiles[0][1].width; rows=(len(tiles)+cols-1)//cols
    hs=[max(t[1].height for t in tiles[r*cols:(r+1)*cols]) for r in range(rows)]
    S=Image.new('RGB',(cols*w,sum(hs)+16*rows),(0,0,0)); dr=ImageDraw.Draw(S); y=0
    for r in range(rows):
        for c,(lab,I) in enumerate(tiles[r*cols:(r+1)*cols]):
            S.paste(I,(c*w,y+16)); dr.text((c*w+3,y+2),lab,fill=(255,255,255))
        y+=hs[r]+16
    S.save(out); print(out,S.size,S.size[0]*S.size[1]/1e6)
if sys.argv[2]=='A':
    sheet([('film frame %d  rail, real size'%f,crop(f,300,300)) for f in range(6550,6562)],4,'/tmp/a-sheet.png')
else:
    t=[('film frame %d  %s'%(f,'fired' if f<6534 else 'rail'),im(f).resize((360,202),Image.LANCZOS)) for f in range(6529,6537)]
    S1=[t[i] for i in range(8)]
    t2=[('film frame %d  rail, real size'%f,crop(f,360,300)) for f in range(6534,6538)]
    sheet(S1,4,'/tmp/b-top.png'); sheet(t2,4,'/tmp/b-bot.png')
    a=Image.open('/tmp/b-top.png'); b=Image.open('/tmp/b-bot.png'); S=Image.new('RGB',(1440,a.height+b.height)); S.paste(a,(0,0)); S.paste(b,(0,a.height)); S.save('/tmp/b-sheet.png'); print(S.size,S.size[0]*S.size[1]/1e6)
