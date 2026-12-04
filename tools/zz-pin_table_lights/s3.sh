cd /home/user/workspace/wjae
K=src/scenes/pinball/kit/table-lights.ts
fr() { f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f; [ $f -ge 850 ]; }
git checkout HEAD -- src/scenes/pinball
sed -i "s/for (const layer of PICTURE_LAYERS) cell(span, layer)?.draw?.(at, list)/for (const layer of ['table'] as const) cell(span, layer)?.draw?.(at, list)/" src/scenes/pinball/index.ts
for v in $1; do
  cp /tmp/kit-$v.ts $K; npx tsc --noEmit -p . | head -3
  fr && { rm -rf /tmp/T-$v; node tools/scene-frames.mjs --scene pinball --film-frames $(seq -s, 4072 4084) --out /tmp/T-$v > /tmp/T-$v.log 2>&1; }
done
git checkout HEAD -- src/scenes/pinball; git status --short; echo DONE
