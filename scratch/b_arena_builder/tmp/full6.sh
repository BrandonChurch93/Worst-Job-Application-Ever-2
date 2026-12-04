mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
low() { if [ $(df --output=avail -m /tmp | tail -1) -lt 800 ]; then echo "STOPPED: under 800 MB free" > /tmp/q6.stop; exit 1; fi; }
cd /tmp/c8s-j15
for f in 10176 10248; do low; seqr $f $f 1 /tmp/j15.log; mvout On; done
sed -i "175a\\      { const names = 'arena-after-smoke'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
for f in 10176 10248; do low; seqr $f $f 1 /tmp/j15.log; mvout Of; done
sed -i '/TESTLINE/d' src/arena/index.ts
touch /tmp/q6.a
for f in 10128 10320 10056 10368 10046 10068 10080 10092 10104 10116 10140 10152 10164 10188 10200 10212 10224 10236 10260 10272 10284 10296 10308 10332 10344 10356 10370 10250 10310 10060 10061 10062; do low; seqr $f $f 1 /tmp/j15.log; mvout On; done
touch /tmp/q6.b
sed -i "175a\\      { const names = 'arena-after-smoke'.split(','); let top: THREE.Object3D = root; while (top.parent) top = top.parent; top.traverse((o) => { if (names.includes(o.name)) o.traverse((q) => q.layers.set(31)) }) } // TESTLINE" src/arena/index.ts
for f in 10128 10320 10056 10368 10046 10068 10080 10092 10104 10116 10140 10152 10164 10188 10200 10212 10224 10236 10260 10272 10284 10296 10308 10332 10344 10356 10370; do low; seqr $f $f 1 /tmp/j15.log; mvout Of; done
sed -i '/TESTLINE/d' src/arena/index.ts
touch /tmp/q6.c
cd /tmp/pv15
for f in 10370 10250 10310 10046 10060 10061 10062; do low; seqr $f $f 1 /tmp/pv15.log; mvout Jn; done
touch /tmp/q6.done
