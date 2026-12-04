#!/bin/bash
# usage: sd.sh <name> frames...   (sync mend -> wjae, draw draft frames, keep them, make 960 views)
name=$1; shift
cd /home/user/workspace
free=$(df -BM --output=avail,target /home/user/workspace | tail -1 | awk '{print $1}' | tr -d M)
if [ "$free" -lt 850 ]; then echo "DISK $free under 850, no draw"; exit 1; fi
for f in src/cursor/act/arms.ts src/cursor/body.ts src/cursor/film/tugged.ts src/pages/step1/real/{machine,machineShape,air,paper,paperSolve,shreds,shredsShape}.ts src/pages/step1/resume/{index,script}.ts; do cmp -s wjae-mend/$f wjae/$f || cp wjae-mend/$f wjae/$f; done
cd wjae && bash ../scratch/drawlist.sh ../scratch/$name.log "$@"; tail -1 ../scratch/$name.log
mkdir -p ../scratch/keep/$name
for f in "$@"; do cp out/work/seq/frame-00$f-hd-draft.png ../scratch/keep/$name/; done
cd .. && python3 - "$name" "$@" <<'P'
import sys
from PIL import Image
name=sys.argv[1]
for f in sys.argv[2:]:
    Image.open(f'scratch/keep/{name}/frame-00{f}-hd-draft.png').resize((960,540),Image.LANCZOS).save(f'scratch/keep/{name}/v{f}.png')
P
echo "disk ${free}M"
