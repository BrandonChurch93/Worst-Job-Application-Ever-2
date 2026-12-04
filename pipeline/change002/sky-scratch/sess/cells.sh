cd /tmp/cc_s95
i=0
for c in "0, 0" "0.25, 0.4" "0.5, 0.2" "0.75, 0.7" "0.15, 0.55" "0.6, 0.9"; do
  sed -i "s/bolt: \[0, 1\], cell: \[[0-9., ]*\]/bolt: [0, 1], cell: [$c]/" src/scenes/fight/kit/sky.ts
  node tools/scene-frames.mjs --scene fight --film-frames 9176 --out /tmp/sess/cell$i > /dev/null 2>&1
  echo "cell$i = $c"
  i=$((i+1))
done
