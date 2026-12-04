cd /home/user/workspace/wjae
# A: lava hidden at 9700 and 9980
sed -i '174a\      lava.object.visible = false; lava.standing.visible = false // TESTLINE' src/arena/index.ts
for f in 9700 9980; do npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f6.log 2>&1; cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl6-off-$f.png; done
sed -i '/TESTLINE/d' src/arena/index.ts
# B: magenta wave and dust at 8800
sed -i '1116a\        gl_FragColor = vec4( 1.0, 0.0, 1.0, 1.0 ); // TESTLINE' src/arena/lava/index.ts
sed -i '1175a\        gl_FragColor = vec4( 0.0, a * 3.0, 0.0, a * 3.0 ); // TESTLINE' src/arena/lava/index.ts
f=8800; npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/f6.log 2>&1; cp out/work/seq/frame-00$f-hd-draft.png /tmp/fl6-mag-$f.png
sed -i '/TESTLINE/d' src/arena/lava/index.ts
echo ALLDONE >> /tmp/f6.log
