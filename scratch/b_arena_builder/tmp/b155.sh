cd /tmp/c8s-ring
draw() { # frame, tag, ros
  F=$1; TAG=$2; NAMES=$3
  sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { let inside = false; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.name === 'arena-lava') inside = true; if (inside \\&\\& names.includes('ro' + o.renderOrder)) o.layers.set(31) }) } // TESTLINE" src/arena/index.ts
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b155.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s155-$F-$TAG.png 2>> /tmp/b155.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b155.log
F=8400
draw $F on ro99
draw $F noro7 ro7
draw $F noro6 ro6
draw $F nolit ro6.3,ro6.2
echo ALLDONE >> /tmp/b155.log
