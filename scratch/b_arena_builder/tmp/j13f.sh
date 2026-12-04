cd /tmp/c8s-j13
draw() { # frame, tag, names
  F=$1; TAG=$2; NAMES=$3
  if [ -n "$NAMES" ]; then sed -i "175a\\      { const names = '$NAMES'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name) || (names.includes('STAND-FLAME') \&\& typeof o.userData.order === 'number' \&\& o.userData.order >= 6.3 \&\& o.userData.order <= 8.6 \&\& (() => { let a = o.parent; while (a \&\& a.name !== 'stand') a = a.parent; return !!a })())) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts; fi
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j13.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j13.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
draw 9560 -Jtxy arena-wounds,STAND-FLAME
touch /tmp/j13f.done
