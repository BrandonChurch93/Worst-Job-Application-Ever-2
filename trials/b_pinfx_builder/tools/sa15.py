# sheet a: the change from the streak to the one body, every frame, small tiles (direction only). usage: sa15.py out
import sys, subprocess, json
from PIL import Image, ImageDraw
out=sys.argv[1]; T=262
turn={6552:'+12/+6',6553:'+6/+9',6554:'-9/-7',6555:'-16/-16',6556:'-13/-9',6557:'-20/-19',6558:'-13/-19',6559:'-12/-15',6560:'-11/-6',6561:'-13/-18',6562:'-8/-4',6563:'-9/-2',6564:'LENS CUT',6565:'+1 (calc.)'}
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
s=Image.new('RGB',(5*T+8,3*T+4+46),(20,20,24)); dr=ImageDraw.Draw(s)
for i,f in enumerate(range(6551,6566)):
    d='d15/out/work/pinfx/r7h' if f<=6563 else 'd15/out/work/pinfx/r7i'
    A=Image.open(f'{d}/{f}.png').convert('RGB'); c=json.load(open(f'{d}/{f}.json')); bx,by,r=c['ballX'],c['ballY'],c['ballScreenPx']/2
    h=int(r*2.4); x0,y0=int(bx-h),int(by-h)
    tile=Image.new('RGB',(2*h,2*h),(60,0,60)); tile.paste(A.crop((max(x0,0),max(y0,0),min(x0+2*h,1920),min(y0+2*h,1080))),(max(-x0,0),max(-y0,0)))
    ox,oy=(i%5)*(T+2),46+(i//5)*(T+2)
    s.paste(tile.resize((T,T),Image.LANCZOS),(ox,oy))
    lab=f'TRIAL FRAME {f}'+(f'  turn {turn[f]}' if f in turn else '')
    dr.rectangle((ox+3,oy+3,ox+9+6*len(lab),oy+17),fill=(0,0,0)); dr.text((ox+6,oy+4),lab,fill=(255,255,255))
dr.text((6,3),f'SHEET A, THE CHANGE AS ONE FIRE: speed-trial tree, pinball helper\'s draft 17 lens, DRAFT setting, drawn 1920x1080, each tile 2.4 ball radii round the ball, shown at 0.34.   {t}',fill=(255,255,255))
dr.text((6,17),'The film slows from 6551 (trial numbers; in the trial the change lies here, not on 6597 to 6600). turn = degrees from the frame before, MEASURED (centroid/point of the fire). Ask: 25 at most.',fill=(255,220,150))
dr.text((6,31),'For placement and direction only, not for the look. Purple = outside the frame. Not committed, not pushed. 6551/6552: the full-pace streak, cut by the tile.',fill=(255,220,150))
s.save(out); print(out,s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6))
