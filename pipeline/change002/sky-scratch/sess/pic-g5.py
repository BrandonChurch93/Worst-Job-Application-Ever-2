import numpy as np
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
D='/home/user/workspace/wjae/out/work/captions-g4mhd/'
X0,X1,Y0,Y1=846,1126,660,880
w,h,L=X1-X0,Y1-Y0,20
base=np.asarray(Image.open(D+'040-boss.unfold.2-0.png').convert('RGBA')).astype(float)
al=base[...,3]; bg=np.array([231.,228.,221.]); ink=np.array([38.,37.,34.])
solid=al>200
t=np.clip(np.abs(base[...,:3]-bg).sum(axis=2)/571.,0,1)*solid
letter=solid&(t>0.5)
def frame(fr): return np.asarray(Image.open(D+f'040-boss.unfold.2-0-frame-{fr}.png').convert('RGB')).astype(float)
def hole(fr): return np.asarray(Image.open(D+f'040-boss.unfold.2-0-hole-{fr}.png').convert('RGBA')).astype(float)
def over(under, rgb, a): return under*(1-a[...,None])+rgb*a[...,None]
def after(fr):
    hp=hole(fr); return over(frame(fr),hp[...,:3],hp[...,3]/255)
def trial(fr):
    hp=hole(fr); k=np.where(al>0,hp[...,3]/np.maximum(al,1),0)
    rgb=np.where(solid[...,None],bg,hp[...,:3]); a=np.where(solid,np.minimum(al,247)*k,hp[...,3])/255
    out=over(frame(fr),rgb,a)
    return over(out,ink,t)
def count(fr):
    hp=hole(fr); return int((letter&((al-hp[...,3])>0)).sum())
def crop(x): return Image.fromarray(np.clip(x[Y0:Y1,X0:X1]+0.5,0,255).astype('uint8'))
fr1=[8697,8700,8706,8712,8715,8718,8721,8724,8727,8730]; fr2=[8715,8721,8727]
H=L+2*(h+L)+L+(h+L)
im=Image.new('RGB',(5*w,H),(20,20,20)); d=ImageDraw.Draw(im); W=(238,238,238)
d.text((4,3),'AS BUILT (the hole in the whole panel): film 1920x1080, draft tier, real size, crop x 846 to 1126, y 660 to 880. Under each: frame, letter pixels the arrow covers of 1174.',fill=W,font=F)
for i,fr in enumerate(fr1):
    x=(i%5)*w; y=L+(i//5)*(h+L)
    im.paste(crop(after(fr)),(x,y)); d.text((x+4,y+h+3),f'frame {fr}: {count(fr)} of 1174 letter pixels',fill=W,font=F)
y=L+2*(h+L)
d.text((4,y+3),'TRIAL, not committed: the hole in the panel\'s ground only, the letters laid in front of the arrow. Right: frame 8721 of the trial at twice the size (x 916 to 1126, y 745 to 855).',fill=W,font=F)
y+=L
for i,fr in enumerate(fr2):
    im.paste(crop(trial(fr)),(i*w,y)); d.text((i*w+4,y+h+3),f'trial, frame {fr}: letters in front',fill=W,font=F)
z=Image.fromarray(np.clip(trial(8721)[745:855,916:1126]+0.5,0,255).astype('uint8')).resize((420,220),Image.LANCZOS)
im.paste(z,(3*w+70,y)); d.text((3*w+74,y+h+3),'trial, frame 8721, twice the size',fill=W,font=F)
im.save('/tmp/sess/H/order-g5.png'); print(im.size, im.size[0]*im.size[1], [count(f) for f in fr1])
