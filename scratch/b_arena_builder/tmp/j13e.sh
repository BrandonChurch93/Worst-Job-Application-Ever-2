cd /tmp/c8s-j13
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name) || (names.includes('ACT-FLAME') \&\& typeof o.userData.order === 'number' \&\& o.userData.order >= 6.3 \&\& o.userData.order <= 8.6)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j13.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j13.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
for f in arena/ground.ts arena/lava/bar.ts arena/lava/fire.ts arena/lava/index.ts arena/lava/under.ts; do cp /tmp/snap15/src/$f src/$f; done
draw 9560 -Ju
draw 9560 -Juf arena-fire-flames,arena-fire-flame-bodies,arena-fire-flame-smoke,arena-fire-flame-glow,arena-fire-flame-halo,arena-fire-flame-hearth
for F in 9558 9566 9556 9562 9564; do draw $F -Ju; done
for F in 9556 9558 9560 9562 9564 9566; do draw $F -Jux arena-wounds; done
touch /tmp/j13e.done
