# sheet a, round 8: the change from the streak to the one body, every frame, small tiles. usage: sa15b.py DIR out
import sys, subprocess, json, re
from PIL import Image, ImageDraw
d,out=sys.argv[1:3]; T=262; fs=list(range(6551,6566))
ang=subprocess.check_output(['python3','tmp/ang.py',d]+[str(f) for f in fs]).decode().splitlines()
lab2={}
for l in ang:
    f=int(l.split()[0]); m=re.search(r'way (-?\d+) deg',l); ln=re.search(r'rim ([\d.]+) radii',l); t=re.search(r'before: ([+-]\d+) \(centroid\)',l)
    if m: lab2[f]='way %s%s  len %s'%(m.group(1),(' ('+t.group(1)+')') if t else '',ln.group(1))
lab2[6564]='LENS CUT  '+lab2.get(6564,'').split('  ')[-1]
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
s=Image.new('RGB',(5*T+8,3*T+4+60),(20,20,24)); dr=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    A=Image.open(f'{d}/{f}.png').convert('RGB'); c=json.load(open(f'{d}/{f}.json')); bx,by,r=c['ballX'],c['ballY'],c['ballScreenPx']/2
    h=int(r*2.4); x0,y0=int(bx-h),int(by-h)
    tile=Image.new('RGB',(2*h,2*h),(60,0,60)); tile.paste(A.crop((max(x0,0),max(y0,0),min(x0+2*h,1920),min(y0+2*h,1080))),(max(-x0,0),max(-y0,0)))
    ox,oy=(i%5)*(T+2),60+(i//5)*(T+2)
    s.paste(tile.resize((T,T),Image.LANCZOS),(ox,oy))
    lab=f'TRIAL FRAME {f}  '+lab2.get(f,'')
    dr.rectangle((ox+3,oy+3,ox+9+6*len(lab),oy+17),fill=(0,0,0)); dr.text((ox+6,oy+4),lab,fill=(255,255,255))
dr.text((6,3),f'SHEET A, ROUND 9, THE CHANGE, FIRE ROUND THE REAR OF THE BALL: speed-trial tree, pinball helper\'s draft 17 lens, DRAFT setting, drawn 1920x1080, each tile 2.4 ball radii round the ball, shown at 0.34.   {t}',fill=(255,255,255))
dr.text((6,17),'The film slows from 6551 (trial numbers). way = degrees of the fire\'s centroid from the ball (0 right, 90 up, -90 down), in brackets the turn from the frame before; len = radii past the rim. All MEASURED.',fill=(255,220,150))
dr.text((6,31),'len on 6551/6552 is no measure of the body: the lit wire joins the count and the frame\'s lower edge cuts it. The streak of full pace: 25 in 100 on 6551, 6 in 100 on 6552, none from 6553. He climbs to 6557, falls from 6558 (his height, MEASURED).',fill=(255,220,150))
dr.text((6,45),'For placement, direction and change of shape only, not for the look. Purple = outside the frame. Not committed, not pushed.',fill=(255,220,150))
s.save(out); print(out,s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6)); print('\n'.join(l[:230] for l in ang))
