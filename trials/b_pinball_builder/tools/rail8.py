import sys
from PIL import Image, ImageDraw
d,n,out=sys.argv[1],sys.argv[2],sys.argv[3]
ts=[31.80,31.87,31.93,32.00,32.07,32.13,32.18]
fr=[6666,6670,6674,6678,6682,6686,6689]
tw,th,lab=375,211,13
S=Image.new('RGB',(1500,2*(th+lab)),(0,0,0)); dr=ImageDraw.Draw(S)
for i,t in enumerate(ts):
    im=Image.open(f'{d}/{n}-{t:.2f}.png').convert('RGB').resize((tw,th),Image.LANCZOS)
    x,y=(i%4)*tw,(i//4)*(th+lab); S.paste(im,(x,y+lab)); dr.text((x+3,y),f'frame {fr[i]}  rail camera',fill=(255,255,255))
S.save(out); print(S.size)
