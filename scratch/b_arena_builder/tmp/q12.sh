HIDE="175a\\      { const names = 'arena-after-smoke'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE"
cd /tmp/c8s-j15
sed -i "$HIDE" src/arena/index.ts
rm -f out/work/seq/frame-0*-hd-draft.png
npm run -s seq -- --first 10080 --last 10080 --step 1 --tier draft --format hd --force >> /tmp/j15.log 2>&1
mv out/work/seq/frame-010080-hd-draft.png /tmp/s197-10080-Of.png
sed -i '/TESTLINE/d' src/arena/index.ts
touch /tmp/q12.done
rm -f /tmp/q7.x /tmp/q7.b /tmp/q7.c /tmp/q7.done /tmp/q7.sed
sh /tmp/full7.sh
