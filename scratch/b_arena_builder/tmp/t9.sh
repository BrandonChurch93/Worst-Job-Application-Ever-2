mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/c8s-j15
seqr 10176 10176 1 /tmp/j15.log; mvout T9
touch /tmp/t9a.done
sed -i "175a\\      { let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { const m = (o as THREE.Mesh).material as { uniforms?: Record<string, { value: unknown }> } | undefined; if (m \\&\\& m.uniforms \\&\\& m.uniforms.uSunk \\&\\& (m.uniforms.uSunk.value as number) > 0) o.layers.set(31) }) } // TESTLINE" src/arena/index.ts
seqr 10176 10176 1 /tmp/j15.log; mvout Dp
sed -i '/TESTLINE/d' src/arena/index.ts
touch /tmp/t9b.done
seqr 10248 10248 1 /tmp/j15.log; mvout T9
touch /tmp/t9.done
