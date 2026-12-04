import sys
from PIL import Image, ImageChops
a,b=sys.argv[1],sys.argv[2]; fs=sys.argv[3:]; tot=0
for f in fs:
    x=Image.open(f'/tmp/sess/K/{a}-f{f}.png').convert('RGB'); y=Image.open(f'/tmp/sess/K/{b}-f{f}.png').convert('RGB')
    c=ImageChops.difference(x,y).convert('L').point(lambda v: 255 if v else 0).histogram()[255]; tot+=c
    print(f'film frame {f}: {c} of {x.size[0]*x.size[1]} px differ')
print(f'FILM STILLS OUTSIDE THE SCENE {a} vs {b}: {tot} px differ in {len(fs)} pictures')
