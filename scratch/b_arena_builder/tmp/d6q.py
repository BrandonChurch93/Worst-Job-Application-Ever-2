from PIL import Image
import numpy as np, sys
T=sys.argv[1]
j=Image.open('/tmp/p197-10250-Jp.png').convert('RGB'); a=Image.open(f'/tmp/p197-10250-{T}.png').convert('RGB'); ap=Image.open('/tmp/v-approved960.png').convert('RGB')
z=Image.new('RGB',(1200,680))
for i,(im,c1,c2) in enumerate(((j,(200,280,400,480),(200,400,400,540)),(a,(200,280,400,480),(200,400,400,540)),(ap,(200,60,400,260),(180,300,380,440)))):
    z.paste(im.crop(c1).resize((400,400),Image.LANCZOS),(i*400,0)); z.paste(im.crop(c2).resize((400,280),Image.LANCZOS),(i*400,400))
z.save('/tmp/v-d6z.png'); a.save('/tmp/v-d6.png')
A=np.asarray(j).astype(int); B=np.asarray(a).astype(int); d=np.abs(A-B).max(axis=2)
print(T,'button',int((d[344:419,566:753]>0).sum()),'words',int((d[76:121,545:781]>0).sum()),'largest',int(d[76:121,545:781].max()),'whole',int((d>0).sum()))
