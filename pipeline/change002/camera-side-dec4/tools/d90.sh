cd /tmp/k1
for t in "a -152 17" "b -84 20" "c -40 20"; do set -- $t
  python3 e3.py $2 $3 || exit 2
  (cd join5 && node tools/scene-frames.mjs --scene fight --film-frames 12440 --out /tmp/k1/st90$1) || exit 3
done
cp /tmp/k1/s8-trial-p6-final.ts /tmp/k1/fs/src/scenes/fight/s8-bars-046-055/lens.ts
cp /tmp/k1/s8-trial-p6-final.ts /tmp/k1/join5/src/scenes/fight/s8-bars-046-055/lens.ts
