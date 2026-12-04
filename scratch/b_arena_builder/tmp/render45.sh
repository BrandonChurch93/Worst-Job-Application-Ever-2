cd /tmp/c8s-head
r() { npm run -s seq -- --first 8800 --last 8800 --tier draft --format hd --force 2>&1 | tail -1 | sed "s/^/$1 /" >> /tmp/render45.log; cp out/work/seq/frame-008800-hd-draft.png /tmp/p8800-$1.png; }
r plain
sed -i 's/    if (light \&\& s.fill > 0.05) {/    if (false \&\& light \&\& s.fill > 0.05) { \/\/ TESTSWITCH/' src/arena/lava/index.ts
grep -c TESTSWITCH src/arena/lava/index.ts >> /tmp/render45.log
r lampsoff
python3 - <<'P'
p='src/arena/index.ts'; s=open(p).read()
old="      lava.pose(light, bodies.slabs.map((g) => g.matrix), view.boss)\n"
assert old in s
s=s.replace(old,old+"      lava.object.visible = false // TESTLINE\n",1); open(p,'w').write(s)
P
r lavaoff
git checkout -q -- src/arena/lava/index.ts src/arena/index.ts
git status --short >> /tmp/render45.log
echo ALLDONE >> /tmp/render45.log
