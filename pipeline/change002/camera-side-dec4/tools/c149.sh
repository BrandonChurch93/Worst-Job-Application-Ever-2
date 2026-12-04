cd /tmp/k1/wa9
C=$1; FR=$2; shift 2
echo "START $(date -u +%H:%M:%SZ) WA9 $(git rev-parse --short=8 HEAD) chunk $C free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
md5sum /tmp/k1/way-a.patch | cut -c1-8
for S in "$@"; do
  cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C149 $C $S SHOTS IS KEEP EXIT $?"
  F=$FR
  if [ "$S" = a ] || [ "$S" = 0 ]; then python3 /tmp/k1/nob.py; echo "C149 $C $S NOB EXIT $?"; fi
  python3 /tmp/k1/camera-pose-hook.py; echo "C149 $C $S HOOK EXIT $?"
  if [ "$S" = a ] || [ "$S" = ab ]; then git apply /tmp/k1/way-a.patch; echo "C149 $C $S WAY A EXIT $?"; fi
  if [ "$S" = 0 ] && [ -f /tmp/k1/c149-$C-old.frames ]; then F=$(cat /tmp/k1/c149-$C-old.frames); fi
  python3 /tmp/k1/lon.py; echo "C149 $C $S LON EXIT $?"
  cp /tmp/k1/camera-pose-dump.mjs pipeline/change002/zz-pose.mjs
  rm -rf /tmp/k1/pf/$C-$S
  node pipeline/change002/zz-pose.mjs --frames $F --name P --out /tmp/k1/pf/$C-$S > /tmp/k1/c149-$C-$S.log 2>&1; echo "C149 $C $S DRAW EXIT $? $(date -u) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
  git checkout HEAD -- src/film-order.json src/pages/step4/index.ts; rm -f pipeline/change002/zz-pose.mjs
  cp /tmp/k1/shots-wa9-scratch-keep.ts src/boss/film/shots.ts; cmp src/boss/film/shots.ts /tmp/k1/shots-wa9-scratch-keep.ts; echo "C149 $C $S SHOTS BACK EXIT $?"
done
echo "C149 $C RESTORE: head $(git rev-parse --short=8 HEAD) dirty [$(git status --short | tr '\n' ' ')]"
echo "END $(date -u +%H:%M:%SZ) free $(df -BM --output=avail,target /home/user/workspace | tail -1)"
echo "C149 $C CHAIN DONE"
