cd /tmp/c8s-ring
FILES="src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts src/arena/finish.ts"
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b197.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/b197.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
for f in $FILES; do cp /tmp/snap2/$f $f; done
cp /tmp/snaplamp/index.ts src/arena/lava/index.ts
sed -i "280a\\    console.warn('LAMPS ' + this.emitters.filter((e) => e.shadow === true).length + ' ask, ' + lamps.filter((l) => l.shadow).length + ' throw of ' + this.shadows + ' slots, pool ' + this.pool + ', emitters ' + this.emitters.length + ' :: ask ' + this.emitters.filter((e) => e.shadow === true).map((l) => [l.x, l.y, l.z, l.power, l.reach].map((v) => Math.round(v * 10) / 10).join(',')).join(' | ') + ' :: throw ' + lamps.filter((l) => l.shadow).map((l) => [l.x, l.y, l.z, l.power, l.reach].map((v) => Math.round(v * 10) / 10).join(',')).join(' | ')) // TESTLINE" src/core/renderer.ts
for F in 9135 9112 9143; do
  draw $F -lampB
  cp out/work/seq/seq-00$F-00$F-hd-draft.json /tmp/lampB-$F.json
done
sed -i '/TESTLINE/d' src/core/renderer.ts
cp /tmp/snap2/src/arena/lava/index.ts src/arena/lava/index.ts
touch /tmp/b328.done
