cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b189.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s189-$F-$TAG.png 2>> /tmp/b189.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b189.log
draw 8762 noring arena-lava-wave-0,arena-lava-wave-1,arena-lava-wave-2,arena-lava-wave-3,arena-lava-wave-wall-0,arena-lava-wave-wall-1,arena-lava-wave-wall-2,arena-lava-wave-wall-3,arena-lava-wave-front-0,arena-lava-wave-front-1,arena-lava-wave-front-2,arena-lava-wave-front-3,arena-lava-wave-dust,arena-lava-answer
draw 8762 nofire arena-fire-lying,arena-fire-standing
echo ALLDONE >> /tmp/b189.log
