#!/bin/bash
# d.sh <tag> <frames...> : build, draw hd draft frames, write 960 and cuts
cd /home/user/workspace/wjae
tag=$1; shift
npx tsc --noEmit -p . | head -5
npx vite build 2>&1 | grep -E "built|rror" 
for f in "$@"; do node tools/seq.mjs --first $f --last $f --tier draft --format hd --by shredder --force 2>&1 | grep -E "rror|fail" ; done
python3 - "$tag" "$@" <<'PY'
import sys
from PIL import Image
tag=sys.argv[1]
for f in map(int,sys.argv[2:]):
    im=Image.open(f'out/work/seq/frame-{f:06d}-hd-draft.png').convert('RGB')
    im.save(f'/home/user/workspace/scratch/{tag}-{f}-hd.png')
    im.crop((700,300,1500,900)).save(f'/home/user/workspace/scratch/{tag}-{f}-cut.png')
    im.crop((940,460,1240,620)).resize((1200,640),Image.LANCZOS).save(f'/home/user/workspace/scratch/{tag}-{f}-z.png')
PY
