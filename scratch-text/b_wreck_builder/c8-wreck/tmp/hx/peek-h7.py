from PIL import Image
import numpy as np
D='/home/user/workspace/wja-scratch/c8/wreck/s47/h7/'
fs=[10106,10238,10310,10370]
ims=[Image.open(D+'f%d.png'%f).convert('RGB') for f in fs]
print([im.size for im in ims])
W=sum(im.size[0]//2 for im in ims)
out=Image.new('RGB',(960,540*2//2+0))
out=Image.new('RGB',(960,540))
for i,im in enumerate(ims):
    out.paste(im.resize((480,270)),((i%2)*480,(i//2)*270))
    a=np.asarray(im).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    red=(r>120)&(r-g>60)&(r-b>70)
    print(fs[i],'red share %.2f'%(100*red.mean()), 'mean r-g on red %.1f'%((r-g)[red].mean() if red.any() else 0))
out.save('/home/user/workspace/wja-scratch/c8/wreck/tmp/hx/peek-h7.png')
