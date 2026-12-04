from PIL import Image, ImageDraw
import numpy as np, json, sys
b='/home/user/workspace/'
SRC={'B':(b+'repo/out/work/pinfx/stB/','BEFORE: feb6a5e6 as pushed, effects ON'),'A':(b+'pin741/out/work/pinfx/stA/','AFTER: feb6a5e6 + my change (not committed), effects ON')}
F=list(range(6906,6919))
def meas(p,f):
    j=json.load(open(p+'%d.json'%f)); x,y,r=j['ballX'],j['ballY'],j['ballScreenPx']/2
    a=np.asarray(Image.open(p+'%d.png'%f).convert('RGB')).astype(float)
    lum=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    yy,xx=np.mgrid[0:1080,0:1920]; ball=(xx-x)**2+(yy-y)**2<(r-4)**2
    hot=lum>235
    org=(a[...,0]-a[...,2]>70)&(a[...,0]>150)
    return dict(f=f,x=x,y=y,r=r,hot=int(hot.sum()),hotOut=int((hot&~ball).sum()),ballArea=int(np.pi*r*r),orgIn=int((org&ball).sum()),mean=float(lum.mean()),up=float(lum[:540].mean()))
for k,(p,title) in SRC.items():
    W=Image.new('RGB',(1300,884),(18,18,18)); d=ImageDraw.Draw(W); wh=(255,255,255)
    d.text((4,1),'pinfx stand117 %s | film frames 6906 to 6918 at 1920 by 1080 | row one: whole frames at 0.052'%title,fill=wh)
    for i,f in enumerate(F):
        im=Image.open(p+'%d.png'%f).convert('RGB').resize((100,56),Image.LANCZOS); W.paste(im,(i*100,13))
    y0=70
    for i,f in enumerate(F):
        j=json.load(open(p+'%d.json'%f)); x,y=round(j['ballX']),round(j['ballY'])
        im=Image.open(p+'%d.png'%f).convert('RGB').crop((x-232,y-232,x+232,y+232)).resize((260,260),Image.LANCZOS)
        r,c=divmod(i,5); W.paste(im,(c*260,y0+r*271+11)); d.text((c*260+3,y0+r*271),'film %d %s | ball cut at 0.56'%(f,'BEFORE' if k=='B' else 'AFTER'),fill=wh)
    m=[meas(p,f) for f in F]
    ty=y0+2*271+16
    j=json.load(open(p+'6917.json')); x,y=round(j['ballX']),round(j['ballY'])
    W.paste(Image.open(p+'6917.png').convert('RGB').crop((x-245,y-185,x+15,y+75)),(3*260,y0+2*271+11)); d.text((3*260+3,y0+2*271),'film 6917 %s | the arrow at real size'%('BEFORE' if k=='B' else 'AFTER'),fill=wh)
    d.text((4*260+6,ty-14),'whole frame, px of 1920 by 1080:\nbrighter than 235 outside the ball\n| the ball\'s area | upper half mean\n'+'\n'.join('%d: %6d | %d | %.0f'%(q['f'],q['hotOut'],q['ballArea'],q['up']) for q in m),fill=wh)
    out=b+'repo/out/work/sheets/pinfx-stand117-%s.png'%('before' if k=='B' else 'after'); W.save(out)
    print(out,W.size,W.size[0]*W.size[1]/1e6)
    for q in m: print(k,q['f'],'hot',q['hot'],'hotOut',q['hotOut'],'ballArea',q['ballArea'],'orgIn',q['orgIn'],'mean %.1f up %.1f'%(q['mean'],q['up']),'ball %d,%d r %d'%(q['x'],q['y'],q['r']))
