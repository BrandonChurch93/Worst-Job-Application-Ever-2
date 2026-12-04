cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts src/arena/finish.ts; do cp /home/user/workspace/wjae/$f $f; done
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
cp src/post/emitters.ts /tmp/emitters.keep.ts
sed -i 's|^  const lamps: Lamp\[\] = \[\]$|  const lamps: Lamp[] = []; if (list.length >= 0) return lamps // NOEMIT|' src/post/emitters.ts
grep -c NOEMIT src/post/emitters.ts > /tmp/b237.count
draw 9560 -noemit
cp /tmp/emitters.keep.ts src/post/emitters.ts
touch /tmp/b237.done
