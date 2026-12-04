# dr.sh "names" frames  : full-picture draws of /tmp/kit-NAME.ts into /tmp/D-NAME
cd /home/user/workspace/wjae
git status --short
for v in $1; do
  cp /tmp/kit-$v.ts src/scenes/pinball/kit/table-lights.ts; npx tsc --noEmit -p . | head -3
  f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f; [ $f -ge 850 ] || break
  rm -rf /tmp/D-$v; node tools/scene-frames.mjs --scene pinball --film-frames $2 --out /tmp/D-$v > /tmp/D-$v.log 2>&1
done
git checkout HEAD -- src/scenes/pinball; git status --short; echo DONE
