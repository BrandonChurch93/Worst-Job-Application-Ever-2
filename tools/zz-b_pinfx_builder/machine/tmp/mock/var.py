import sys, numpy as np
from PIL import Image, ImageDraw
from crown import *
S9=[[-1.2,-0.2,0.45,0.16,0.25,0,1],[-0.95,-0.1,0.7,0.2,0.2,0,0.94],[-0.62,0.2,0.95,0.25,-0.15,0,1],[-0.3,-0.2,0.55,0.18,0.22,0,0.93],[0.02,0.12,1.0,0.28,-0.2,0,1],[0.36,-0.2,0.65,0.2,0.1,0,1],[0.7,0.2,0.9,0.25,-0.2,0,0.95],[1.0,-0.05,0.55,0.18,0.15,0,1],[1.22,0.2,0.4,0.15,-0.2,0,1]]
base=dict(crown=S9, wob=0.8, point=1.0, torn=[1.1,1.0,1.2])
def run(name, variants, frame=6912, samples=1, box=(620,0,1300,520), bg='s164off'):
    ims=[]
    for label,over in variants:
        Q=dict(P); Q.update(base); Q.update(over)
        im=draw(Q, frame, f'/home/user/workspace/pin741/out/work/pinfx/{bg}/{frame}.png', *CEN[frame], box, samples)
        s=stats(im); pil=Image.fromarray(im); ImageDraw.Draw(pil).text((4,4), f"{label} o{s['orange']//100/10} p{s['pale']//100/10} r{s['red']//100/10}", fill=(255,255,255))
        ims.append(pil); print(label, s)
    w,h=ims[0].size; sh=Image.new('RGB',(w*len(ims),h))
    for i,im in enumerate(ims): sh.paste(im,(i*w,0))
    sh.save(f'/home/user/workspace/tmp/mock/{name}.png')
CEN={6906:(1028,588,208),6910:(969,538,222),6911:(957,548,222),6912:(959,538,222),6914:(958,547,222),6918:(1043,565,184)}
if __name__=='__main__':
    exec(open(sys.argv[1]).read())
