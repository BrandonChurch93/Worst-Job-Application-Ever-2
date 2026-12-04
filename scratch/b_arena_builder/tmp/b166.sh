cd /tmp/c8s-ring
draw() { # frame, tag, ros
  F=$1; TAG=$2; NAMES=$3
  sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (o.name === 'arena-fire-standing') o.traverse((q) => q.layers.set(31)); let inside = false; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.name === 'arena-lava') inside = true; if (inside \\&\\& names.includes('ro' + o.renderOrder)) o.layers.set(31) }) } // TESTLINE" src/arena/index.ts
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b166.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s166-$F-$TAG.png 2>> /tmp/b166.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b166.log
F=9135
draw $F noro6 ro6
draw $F noro7 ro7
draw $F noro62 ro6.2
echo ALLDONE >> /tmp/b166.log
