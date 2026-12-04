cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts; do cp /home/user/workspace/wjae/$f $f; done
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
rm -f /tmp/b213.done
: > /tmp/b197.log
draw 10076 -all ""
draw 10076 -nosmoke arena-fire-smoke-columns,arena-lava-wave-dust,arena-wisps
draw 10076 -nomine arena-lava,arena-lava-standing,arena-lava-answer,arena-lava-wave-dust,arena-fire-lying,arena-fire-standing,arena-fire-smoke-columns,arena-finish,arena-wisps,arena-chips
touch /tmp/b213.done
