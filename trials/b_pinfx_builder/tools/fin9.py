import json, subprocess
from PIL import Image, ImageDraw
t=subprocess.check_output(['date','-u','+%Y-%m-%d %H:%MZ']).decode().strip()
W,H=740,740
s=Image.new('RGB',(2*W+6,H+34),(20,20,24)); dr=ImageDraw.Draw(s)
for i,(d,f) in enumerate((('r9fin',6608),('r9fin2',6619))):
    im=Image.open(f'd15/out/work/pinfx/{d}/{f}.png').convert('RGB'); c=json.load(open(f'd15/out/work/pinfx/{d}/{f}.json')); bx,by,r=c['ballX'],c['ballY'],c['ballScreenPx']/2
    x0=int(min(max(bx-W*0.38,0),1920-W)); y0=int(min(max(by-H*0.68,0),1080-H))
    s.paste(im.crop((x0,y0,x0+W,y0+H)),(i*(W+6),34))
    lab=f'TRIAL FRAME {f}  FINAL TIER (24 samples)  film px x {x0}-{x0+W}, y {y0}-{y0+H}'
    dr.rectangle((i*(W+6)+3,37,i*(W+6)+9+6*len(lab),51),fill=(0,0,0)); dr.text((i*(W+6)+6,38),lab,fill=(255,255,255))
dr.text((6,3),f'ROUND 9 AT THE FINAL TIER, real size (1 px = 1 film px of 1920x1080), speed-trial tree, trial numbers, not committed. Drawn once, pictures deleted after this sheet.   {t}',fill=(255,255,255))
dr.text((6,17),'For the look. On 6608 the fire and sparks at the top right are the GARAGE ROOF, not the ball.',fill=(255,220,150))
s.save('tmp/sheetF9.png'); print(s.size,'%.3f MP'%(s.size[0]*s.size[1]/1e6))
