cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts; do cp /home/user/workspace/wjae/$f $f; done
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b192.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s192-$F$TAG.png 2>> /tmp/b192.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b192.log
for F in 8762 8755 8769 8776 8783 8790; do draw $F "" ""; done
RING=arena-lava-wave-0,arena-lava-wave-1,arena-lava-wave-2,arena-lava-wave-3,arena-lava-wave-wall-0,arena-lava-wave-wall-1,arena-lava-wave-wall-2,arena-lava-wave-wall-3,arena-lava-wave-front-0,arena-lava-wave-front-1,arena-lava-wave-front-2,arena-lava-wave-front-3,arena-lava-wave-dust
draw 8762 -noring $RING
draw 8790 -noring $RING
draw 8762 -nostanding arena-lava-standing
draw 8762 -nofx fight-fx
echo ALLDONE >> /tmp/b192.log
