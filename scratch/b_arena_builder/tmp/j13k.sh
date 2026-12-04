cd /tmp/c8s-j13
drawp() { # frame, tag: the arrow's own puffs off (an instanced mesh of 262 places)
  F=$1; TAG=$2
  sed -i "175a\\      { let top: THREE.Object3D = root; while (top.parent) top = top.parent; let hid = 0; top.traverse((o) => { const m = o as THREE.InstancedMesh; if (m.isInstancedMesh && m.instanceMatrix.count === 262) { m.layers.set(31); hid++ } }); if (!(globalThis as any).__hidSaid) { (globalThis as any).__hidSaid = 1; console.log('HIDPUFFS ' + hid) } } // TESTLINE" src/arena/index.ts
  npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/j13.log 2>&1
  mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s197-$F$TAG.png 2>> /tmp/j13.log
  sed -i '/TESTLINE/d' src/arena/index.ts
}
drawp 9560 -Lp
drawp 9564 -Lp
touch /tmp/j13k.done
