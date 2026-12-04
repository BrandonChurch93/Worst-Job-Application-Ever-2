until grep -q ALLDONE /tmp/b185.log; do sleep 3; done
cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b194.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s194-$F$TAG.png 2>> /tmp/b194.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b194.log
RING=arena-lava-wave-0,arena-lava-wave-1,arena-lava-wave-2,arena-lava-wave-3,arena-lava-wave-wall-0,arena-lava-wave-wall-1,arena-lava-wave-wall-2,arena-lava-wave-wall-3,arena-lava-wave-front-0,arena-lava-wave-front-1,arena-lava-wave-front-2,arena-lava-wave-front-3,arena-lava-wave-dust
draw 8783 -noring $RING
draw 8762 -nostand stand
echo ALLDONE >> /tmp/b194.log
