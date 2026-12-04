import numpy as np, glob, os
from PIL import Image
n=np.asarray(Image.open('sd462/none-f008515.png').convert('RGB')).astype(float)
for p in sorted(glob.glob('sd462/*-f008515.png')):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); df=np.abs(a-n).sum(axis=2)>30
    yy,xx=np.nonzero(df)
    print(os.path.basename(p)[:-12].ljust(20),'changed px',df.sum(), '' if df.sum()==0 else f'box x {xx.min()}..{xx.max()} y {yy.min()}..{yy.max()}', 'left third lower/middle changed', df[150:540,0:330].sum())
