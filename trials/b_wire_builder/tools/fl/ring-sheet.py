exec(open('/tmp/fl/bc-box.py').read())
exec(open('/tmp/fl/bc-count.py').read().split("def cnt")[0])
from PIL import ImageDraw, ImageFont
fr=[12617,12625]; sides=[('cb','the join he saw: cb4be3a6, switches off, file frame %d'),('tip','the tip a4eee659, overlay on, played %d'),('port','tip + hold + state + port, overlay on, played %d')]
sc=1.7; P=45; rows=[]
try: ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
except Exception: ft=ImageFont.load_default()
for f in fr:
    c=cap(im(path('cb',f))); x0,y0,x1,y1=max(0,c[0]-P),max(0,c[1]-P),min(959,c[2]+P),min(539,c[3]+P)
    row=[]
    for s,lab in sides:
        g=Image.open(path(s,f)).convert('RGB').crop((x0,y0,x1+1,y1+1))
        g=g.resize((int(g.width*sc),int(g.height*sc)),Image.NEAREST)
        t=Image.new('RGB',(g.width,g.height+20),(20,20,20)); t.paste(g,(0,20))
        ImageDraw.Draw(t).text((4,3),lab%(f-2525 if s=='cb' else f),fill=(235,235,235),font=ft)
        row.append(t)
    rows.append(row)
W=sum(t.width for t in rows[0])+8*2; H=sum(r[0].height for r in rows)+8+22
sh=Image.new('RGB',(W,H),(20,20,20))
ImageDraw.Draw(sh).text((4,4),'Walk, the cap and 45 px round it, enlarged 1.7 times, draft tier. Line 1 take and the 13 beats of powerUp are stand-ins for timing only.',fill=(235,235,235),font=ft)
y=22
for r in rows:
    x=0
    for t in r: sh.paste(t,(x,y)); x+=t.width+8
    y+=r[0].height+8
sh.save('/tmp/r10/send/walk-ring-three-sides.png'); print(sh.size, sh.width*sh.height/1e6)
