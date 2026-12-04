import sys
from PIL import Image, ImageChops
a,b=sys.argv[1],sys.argv[2]; names=['still boss.slabs 0.46','still boss.finish 0.35','still boss.finish 1','rest still (live look)','still boss.slabs 0.2','still boss.finish 0.15','still boss.finish 0.6','still boss.finish 0.85']
tot=0
for i in range(8):
    x=Image.open(f'/tmp/sess/K/live-{a}-{i}.png').convert('RGB'); y=Image.open(f'/tmp/sess/K/live-{b}-{i}.png').convert('RGB')
    c=ImageChops.difference(x,y).convert('L').point(lambda v: 255 if v else 0).histogram()[255]; tot+=c
    print(f'{names[i]}: {c} of {x.size[0]*x.size[1]} px differ')
print(f'LIVE STILLS {a} vs {b}: {tot} px differ in 8 pictures')
