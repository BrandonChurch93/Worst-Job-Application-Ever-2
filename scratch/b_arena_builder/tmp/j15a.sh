cd /tmp/c8s-j15
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j15.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j15.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
for F in 10250 10106 10166 10370; do draw $F -Kb; draw $F -Kbx arena-wounds; done
git apply -R /tmp/scorch-cut2.patch
for F in 10250 10106; do draw $F -K0; draw $F -K0x arena-wounds; done
git apply /tmp/scorch-cut2.patch
touch /tmp/j15a.done
