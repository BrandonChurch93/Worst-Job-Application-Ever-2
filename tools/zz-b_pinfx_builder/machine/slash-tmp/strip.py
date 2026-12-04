import sys
from PIL import Image
def strip(out, items, d='h0', w=300, h=240):
    W=Image.new('RGB',(w*len(items),h))
    for i,(f,(cx,cy)) in enumerate(items):
        W.paste(Image.open(f'tmp/{d}/f00{f}.png').convert('RGB').crop((cx-w//2,cy-h//2,cx+w//2,cy+h//2)),(i*w,0))
    W.save(out,quality=90)
A=[(4023,(580,215)),(4024,(560,220)),(4025,(550,220)),(4026,(530,215)),(4027,(515,212))]
B=[(4049,(331,279)),(4050,(370,267)),(4051,(438,242)),(4075,(411,316)),(4076,(411,303)),(4077,(424,267))]
if __name__=='__main__':
    d=sys.argv[1]
    strip(f'/tmp/{d}a.jpg',A,d); strip(f'/tmp/{d}b.jpg',B,d)
