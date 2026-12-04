# usage: run.sh STRIP.mp4   (the strip's first picture is n 385). Planner A's pass.py unchanged, at every start; then the same pairs at 960 by 540.
set -e
W=/tmp/pa/work; rm -rf $W; mkdir -p $W; cp /tmp/pa/pass.py $W/; cp "$1" $W/STRIP.mp4; cd $W
md5sum pass.py
for s in 0 1 2 3 4 5; do ffmpeg -v error -y -i STRIP.mp4 -vf "select='eq(mod(n\,6)\,$s)'" -fps_mode passthrough -c:v libx264 -crf 12 -pix_fmt yuv420p s$s.mp4 && python3 pass.py d$s s$s.mp4 && python3 -c "import numpy as np;print('start',$s,np.load('d$s/d.npy').round(1).tolist())"; done
python3 - <<'P'
import numpy as np, glob
from PIL import Image
small={}; big={}
for s in range(6):
    c=np.load(f'd{s}/d.npy'); fs=sorted(glob.glob(f'd{s}/f/*.jpg'))
    g=[np.asarray(Image.open(f).convert('L'),float) for f in fs]
    for i,v in enumerate(c):
        n=385+s+6*i; small[n]=float(v); big[n]=float(np.abs(g[i+1]-g[i]).mean())
for name,lo,hi in (('THE BAR, first frame 387 to 406',387,406),('beyond, first frame 407 to 450',407,450)):
    ks=[n for n in sorted(small) if lo<=n<=hi]
    print(name)
    print(' 480 by 270 (the script):',' '.join(f'{n}:{small[n]:.1f}' for n in ks))
    print(' least %.1f on %d to %d; under 17:'%(min(small[n] for n in ks),min(ks,key=lambda n:small[n]),min(ks,key=lambda n:small[n])+6),[f'{n}:{small[n]:.1f}' for n in ks if small[n]<17])
    print(' 960 by 540 (same jpgs, grey):',' '.join(f'{n}:{big[n]:.1f}' for n in ks))
    print(' least %.1f on %d; under 17:'%(min(big[n] for n in ks),min(ks,key=lambda n:big[n])),[f'{n}:{big[n]:.1f}' for n in ks if big[n]<17])
P
md5sum pass.py
