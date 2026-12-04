cd /tmp/c8s-j13
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j13.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j13.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
python3 /tmp/patch-sight.py src/arena/lava/index.ts
draw 9560 -Lf arena-fire-flames,arena-fire-flame-bodies,arena-fire-flame-smoke,arena-fire-flame-glow,arena-fire-flame-halo,arena-fire-flame-hearth
draw 9560 -Lae arena-fire-ash,arena-fire-embers
touch /tmp/j13j.done
