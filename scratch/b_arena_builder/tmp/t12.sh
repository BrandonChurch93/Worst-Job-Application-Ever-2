mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/c8s-j15
n=$(grep -n "float a = \${L.thick" src/arena/afterblast.ts | cut -d: -f1)
sed -i "${n}a\\        if ( away <= 0.0 ) { gl_FragColor = vec4( 1.0, 0.0, 0.0, 0.5 ); return; } // TESTLINE" src/arena/afterblast.ts
for f in 10092 10128 10248 10320; do seqr $f $f 1 /tmp/j15.log; mvout Bx; done
sed -i '/TESTLINE/d' src/arena/afterblast.ts
touch /tmp/t12.done
