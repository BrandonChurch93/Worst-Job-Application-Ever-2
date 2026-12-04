from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
def cut(tag,f,box): return Image.open(f'/tmp/sess/K/{tag}-f{f}.png').convert('RGB').crop(box)
def sheet(out, tiles, title):
    w=sum(t[0].width for t in tiles)+4*(len(tiles)-1); h=max(t[0].height for t in tiles)+44
    s=Image.new('RGB',(w,h),(18,18,20)); d=ImageDraw.Draw(s); d.text((6,3),title,font=F,fill=(235,235,235))
    x=0
    for im,label in tiles:
        s.paste(im,(x,44)); d.text((x+6,24),label,font=F,fill=(235,235,235)); x+=im.width+4
    s.save(out); print(out, s.size, round(s.width*s.height/1e6,2),'MP')
A=(1500,0,1860,520)
sheet('/tmp/sess/send/r49-bolt-pairs.png',[(cut('kp',9558,A),'9558 pushed 08095736'),(cut('kb',9558,A),'9558 new draft'),(cut('kp',9565,A),'9565 pushed 08095736'),(cut('kb',9565,A),'9565 new draft')],'FALL strike, real size cuts x 1500 to 1860, y 0 to 520 of 1920 by 1080, on join 6dc2ae1f (draft, not committed)')
B=(1505,0,1900,520)
z=cut('kb',9558,(1660,0,1810,260)).resize((300,520),Image.LANCZOS)
sheet('/tmp/sess/send/r49-bolt-row.png',[(cut('kb',9558,B),'9558 new, real size'),(cut('kb',9559,B),'9559 new'),(cut('kb',9560,B),'9560 new'),(z,'9558 x 1660 to 1810, twice size')],'FALL strike, new draft: frames 9558, 9559, 9560 at real size, x 1505 to 1900, y 0 to 520, on join 6dc2ae1f (draft, not committed)')
