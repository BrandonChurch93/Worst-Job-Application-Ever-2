from PIL import Image
import numpy as np
im=Image.open('/tmp/s93-10250-b.png').convert('RGB')
a=np.asarray(im).astype(float); l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]; print(round(l.mean(),1))
s=Image.new('RGB',(1920,1260))
s.paste(im.crop((380,60,860,420)).resize((960,720),Image.NEAREST),(0,0))
s.paste(im.crop((380,560,860,920)).resize((960,720),Image.NEAREST),(960,0))
s.paste(im.crop((330,0,1290,540)),(0,720)); s.paste(Image.open('/home/user/workspace/wjae/references/approved-002/finish-button-left.png').convert('RGB').crop((960,0,1920,540)),(960,720))
s.save('/tmp/s93-crust.png')
