import sys
from PIL import Image, ImageChops
a,b=sys.argv[1],sys.argv[2]; n=int(sys.argv[3]); names=['still boss.slabs 0.46','still boss.finish 0.35','still boss.finish 1','rest still (live look)']
tot=0
for i in range(n):
    x=Image.open(f'/tmp/sess/K/live-{a}-{i}.png').convert('RGB'); y=Image.open(f'/tmp/sess/K/live-{b}-{i}.png').convert('RGB')
    d=ImageChops.difference(x,y).convert('L').point(lambda v: 255 if v else 0)
    c=d.histogram()[255]; tot+=c
    print(f'{names[i]}: {c} of {x.size[0]*x.size[1]} px differ')
print(f'STILLS {a} vs {b}: {tot} px differ in {n} pictures')
