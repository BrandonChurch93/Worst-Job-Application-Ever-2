cd /tmp/c8s-ring
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then
    sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { let inside = false; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.name === 'arena-lava-standing') inside = true; if (inside \\&\\& names.includes('ro' + o.renderOrder)) o.layers.set(31) }) } // TESTLINE" src/arena/index.ts
  fi
  npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b135.log 2>&1
  mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s135-$F-$TAG.png 2>> /tmp/b135.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
: > /tmp/b135.log
F=9050
draw $F noglow ro9.2
draw $F nosmoke ro11
draw $F nodrops ro10,ro10.1
draw $F nowall ro11.05,ro11.1
echo ALLDONE >> /tmp/b135.log
