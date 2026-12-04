from PIL import Image
import json, glob, sys
J='/tmp/cc_j97/'; K='/tmp/sess/K/'
after=json.load(open(J+'pipeline/change002/shell-film-captions-960x540.json'))['captions']
out=sys.argv[1]; y0,y1=int(sys.argv[2]),int(sys.argv[3]); frames=[int(x) for x in sys.argv[4:]]
s=Image.new('RGB',(960,(y1-y0+4)*len(frames)*2),(255,0,255))
for i,fr in enumerate(frames):
    g=glob.glob(K+f'zm*-f{fr}.png'); im=Image.open(g[0]).convert('RGBA'); c=[x for x in after if x['first']<=fr<=x['last']]
    s.paste(im.convert('RGB').crop((0,y0,960,y1)),(0,(y1-y0+4)*(2*i)))
    im.alpha_composite(Image.open(J+c[0]['file']).convert('RGBA'))
    s.paste(im.convert('RGB').crop((0,y0,960,y1)),(0,(y1-y0+4)*(2*i+1)))
s.save(out); print(s.size)
