cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts; do cp /home/user/workspace/wjae/$f $f; done
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
rm -f /tmp/b217.done
draw 8259 -nowave arena-lava-wave-0,arena-lava-wave-wall-0,arena-lava-wave-front-0,arena-lava-wave-1,arena-lava-wave-wall-1,arena-lava-wave-front-1,arena-lava-wave-2,arena-lava-wave-wall-2,arena-lava-wave-front-2,arena-lava-wave-3,arena-lava-wave-wall-3,arena-lava-wave-front-3,arena-lava-wave-4,arena-lava-wave-wall-4,arena-lava-wave-front-4,arena-lava-wave-5,arena-lava-wave-wall-5,arena-lava-wave-front-5,arena-lava-wave-6,arena-lava-wave-wall-6,arena-lava-wave-front-6,arena-lava-wave-7,arena-lava-wave-wall-7,arena-lava-wave-front-7,arena-lava-wave-8,arena-lava-wave-wall-8,arena-lava-wave-front-8,arena-lava-wave-9,arena-lava-wave-wall-9,arena-lava-wave-front-9,arena-lava-wave-dust
draw 8259 -nolit arena-lava-held-lit
draw 8259 -nopuff arena-wounds
touch /tmp/b217.done
