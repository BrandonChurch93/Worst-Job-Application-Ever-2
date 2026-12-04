cd /home/user/workspace/wjae
for v in "$@"; do
  f=$(free -m | sed -n 2p | awk '{print $4}'); echo "free $f"; [ "$f" -lt 850 ] && { echo STOP; break; }
  cp /tmp/kit-$v.ts src/scenes/pinball/kit/table-lights.ts
  rm -rf /tmp/V-$v; node tools/scene-frames.mjs --scene pinball --film-frames ${FRAMES:-4059,4084,4096,4120,4162,4168} --out /tmp/V-$v 2>&1 | tail -1
done
git checkout HEAD -- src/scenes/pinball/kit/table-lights.ts; git status --short
