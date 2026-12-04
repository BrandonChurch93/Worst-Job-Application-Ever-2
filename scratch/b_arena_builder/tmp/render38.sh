cd /home/user/workspace/wjae
python3 - <<'P'
p='src/arena/index.ts'; s=open(p).read()
old="      lava.pose(light, bodies.slabs.map((g) => g.matrix), view.boss)\n"
s=s.replace(old,old+"      bodies.object.visible = false // TESTLINE\n",1); open(p,'w').write(s)
P
npm run -s seq -- --first 10000 --last 10000 --tier draft --format hd --force 2>&1 | tail -1 >> /tmp/render38.log
cp out/work/seq/frame-010000-hd-draft.png /tmp/h3-10000.png
sed -i '/TESTLINE/d' src/arena/index.ts
python3 - <<'P'
p='src/arena/index.ts'; s=open(p).read()
old="      lava.pose(light, bodies.slabs.map((g) => g.matrix), view.boss)\n"
s=s.replace(old,old+"      lava.object.visible = false // TESTLINE\n",1); open(p,'w').write(s)
P
npm run -s seq -- --first 10000 --last 10000 --tier draft --format hd --force 2>&1 | tail -1 >> /tmp/render38.log
cp out/work/seq/frame-010000-hd-draft.png /tmp/h4-10000.png
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/render38.log
