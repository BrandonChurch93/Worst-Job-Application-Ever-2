mvout() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); mv $f /tmp/s197-$n-$1.png; done; }
seqr() { rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json; npm run -s seq -- --first $1 --last $2 --step $3 --tier draft --format hd --force >> $4 2>&1; }
cd /tmp/c8s-j15
sed -i '367a\        if ( away <= 0.0 ) { gl_FragColor = vec4( 1.0, 0.0, 0.0, 0.5 ); return; } // TESTLINE' src/arena/afterblast.ts
seqr 10128 10128 1 /tmp/j15.log; mvout Bx
seqr 10176 10176 1 /tmp/j15.log; mvout Bx
seqr 10320 10320 1 /tmp/j15.log; mvout Bx
sed -i '/TESTLINE/d' src/arena/afterblast.ts
touch /tmp/t11.done
