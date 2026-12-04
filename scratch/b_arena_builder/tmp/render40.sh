cd /home/user/workspace/wjae
python3 - <<'P'
p='src/arena/index.ts'; s=open(p).read()
old="      lava.pose(light, bodies.slabs.map((g) => g.matrix), view.boss)\n"
s=s.replace(old,old+"      bodies.object.visible = false // TESTLINE\n",1); open(p,'w').write(s)
P
for f in 9700 9760; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | sed "s/^/$f /" >> /tmp/render40.log
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/j1-$f.png
done
sed -i '/TESTLINE/d' src/arena/index.ts
for f in 9760; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | sed "s/^/$f /" >> /tmp/render40.log
  cp out/work/seq/frame-00$f-hd-draft.png /tmp/g2-$f.png
done
echo ALLDONE >> /tmp/render40.log
