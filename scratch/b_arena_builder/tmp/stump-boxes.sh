cd /tmp/join2
mk() { python3 - "$1" <<'P'
import sys
s=open('/tmp/room-o10g-off.ts').read()
a="    room.faded = root.visible && s.fade && Object.keys(s.fade).length ? s.fade : null\n"; assert s.count(a)==1
open('src/scenes/fight/kit/room.ts','w').write(s.replace(a,"    room.faded = "+sys.argv[1]+"\n"))
P
}
df -k /home/user/workspace | tail -1 | awk '{print int($4/1024)" MB free"}'
mk "null"; rm -rf /tmp/sbN; node tools/scene-frames.mjs --scene fight --film-frames 11576,12146,12819,12825,12826,12827 --out /tmp/sbN > /tmp/sbN.log 2>&1; echo "N $?"
mk "{ 'pillar.3': 1 }"; rm -rf /tmp/sb3; node tools/scene-frames.mjs --scene fight --film-frames 11576,12146,12826,12827 --out /tmp/sb3 > /tmp/sb3.log 2>&1; echo "3 $?"
for k in 5 6 7; do mk "{ 'pillar.$k': 1 }"; rm -rf /tmp/sb$k; node tools/scene-frames.mjs --scene fight --film-frames 12819,12825,12826,12827 --out /tmp/sb$k > /tmp/sb$k.log 2>&1; echo "$k $?"; done
cp /tmp/room-o10g-off.ts src/scenes/fight/kit/room.ts; git status --short
python3 - <<'P'
from PIL import Image
import numpy as np, os
for k,frames in (('3',['011576','012146','012826','012827']),('5',['012819','012825','012826','012827']),('6',['012819','012825','012826','012827']),('7',['012819','012825','012826','012827'])):
    for x in frames:
        a=np.asarray(Image.open(f'/tmp/sbN/f{x}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/sb{k}/f{x}.png').convert('RGB')).astype(int); d=np.abs(a-b).max(axis=2)
        ys,xs=np.nonzero(d>=6)
        print('pillar',k,'film',x[1:], 'no change (not in the picture)' if not len(xs) else f'box x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}, {len(xs)} pixels, middle ({int(xs.mean())}, {int(ys.mean())})')
P
date -u +%H:%M:%SZ
