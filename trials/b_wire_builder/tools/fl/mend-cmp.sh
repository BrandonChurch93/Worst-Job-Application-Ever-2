set -o pipefail
D=$1
for d in walk2-cb bb-cb mend-cb; do for f in /tmp/fl/$d/f*.png; do [ -e "$f" ] && ln -sf $f /tmp/fl/ruler-all/$(basename $f); done; done
cd /tmp/fl
python3 - $D <<'PY'
import sys,glob,os
import numpy as np
from PIL import Image
D=sys.argv[1]
print('frame\tpx\tat 8+\tat 24+\tlargest')
for f in sorted(glob.glob(D+'/f*.png')):
    g='ruler-all/'+os.path.basename(f)
    if not os.path.exists(g): print(os.path.basename(f),'NO RULER'); continue
    a=np.asarray(Image.open(f).convert('RGB')).astype(int); b=np.asarray(Image.open(g).convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2); print('%s\t%d\t%d\t%d\t%d'%(os.path.basename(f)[1:7].lstrip('0'),(d>0).sum(),(d>=8).sum(),(d>=24).sum(),d.max()))
PY
python3 walk-check.py ruler-all $D 0 scr/wc-$D.tsv && cat scr/wc-$D.tsv
P=""; for f in 10411 10412 10413 10420 10430; do [ -f $D/f0$f.png ] && [ -f ruler-all/f0$f.png ] && P="$P,$f"; done
[ -n "$P" ] && python3 post.py ruler-all $D 0 ${P#,} | cut -c1-230
