import glob, os
from lib import *
for f in sorted(glob.glob(KEPT + '*.wav')):
    n = os.path.basename(f)[:-4]
    if n in ('room-tone', 'hold-music', 'boss-loop'): continue
    print(line(n, profile(load(n))))
