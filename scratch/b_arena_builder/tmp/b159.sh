cd /tmp/c8s-ring
draw() { # frame, tag, ros
  F=$1; TAG=$2; NAMES=$3
  sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { let inside = false; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.name === 'arena-lava') inside = true; if (inside \\&\\& names.includes('ro' + o.renderOrder)) o.layers.set(31) }) } // TESTLINE" src/arena/index.ts
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b159.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s159-$F-$TAG.png 2>> /tmp/b159.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b159.log
F=9560
draw $F nolit ro6.3
draw $F nolake ro5.5,ro5.8
draw $F noseams ro6,ro7,ro6.2
draw $F nopools ro6.4
echo ALLDONE >> /tmp/b159.log
