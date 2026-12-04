import numpy as np, glob, os
from PIL import Image
n=np.asarray(Image.open('sd430/none-f008491.png').convert('RGB')).astype(float)
print(n.shape)
warm=n[:,:,0]-n[:,:,2]
box=(slice(250,360),slice(680,860))
print('none warm mean in box',warm[box].mean().round(1),'max',warm[box].max())
for p in sorted(glob.glob('sd430/*-f008491.png')):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); w=a[:,:,0]-a[:,:,2]
    print(os.path.basename(p)[:-12].ljust(22),'box warm',w[box].mean().round(1),'whole diff',np.abs(a-n).mean().round(2),'box diff',np.abs(a-n)[box].mean().round(1))
Image.open('sd430/none-f008491.png').crop((560,180,960,405)).resize((800,450)).save('v_flare.png')
