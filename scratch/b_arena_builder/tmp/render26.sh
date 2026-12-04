cd /home/user/workspace/wjae
for f in 9230 9340 9160; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-200 | sed "s/^/$f /" >> /tmp/render26.log
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/after-$f.png
done
python3 - <<'P'
p='src/arena/index.ts'; s=open(p).read()
a="    // The surge of light as the page splits.\n"
s=s.replace(a,"    panes.object.visible = guns.object.visible = finish.object.visible = false // TESTLINE\n"+a)
open(p,'w').write(s)
P
npm run -s seq -- --first 9340 --last 9340 --tier draft --format hd --force 2>&1 | tail -1 | sed "s/^/t1 /" >> /tmp/render26.log
cp out/work/seq/frame-009340-hd-draft.png /tmp/t1-9340.png
sed -i 's|    panes.object.visible = guns.object.visible = finish.object.visible = false // TESTLINE|    ground.object.visible = false // TESTLINE|' src/arena/index.ts
npm run -s seq -- --first 9340 --last 9340 --tier draft --format hd --force 2>&1 | tail -1 | sed "s/^/t2 /" >> /tmp/render26.log
cp out/work/seq/frame-009340-hd-draft.png /tmp/t2-9340.png
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/render26.log
