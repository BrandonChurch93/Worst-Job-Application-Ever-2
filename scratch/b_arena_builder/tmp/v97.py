from PIL import Image
import numpy as np
im=Image.open('/tmp/s97-10250-join.png').convert('RGB'); b=Image.open('/tmp/s93-10250-join.png').convert('RGB')
a=np.asarray(im).astype(float); l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]; print(round(l.mean(),1))
s=Image.new('RGB',(1920,1260))
box=(540,640,780,820)
s.paste(b.crop(box).resize((960,720),Image.LANCZOS),(0,0)); s.paste(im.crop(box).resize((960,720),Image.LANCZOS),(960,0))
s.paste(im.crop((330,0,1290,540)),(0,720)); s.paste(im.crop((330,540,1290,1080)),(960,720))
s.save('/tmp/s97-view.png')
