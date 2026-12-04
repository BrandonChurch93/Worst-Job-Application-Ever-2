cd /home/user/workspace/wjae
python3 - <<'P'
p='src/arena/index.ts'; s=open(p).read()
old="    finish.pose(view, light, o.beam)\n"
s=s.replace(old,old+"    { const w = root.getObjectByName('arena-wounds'); if (w) w.visible = false } // TESTLINE\n",1); open(p,'w').write(s)
P
npm run -s seq -- --first 9700 --last 9700 --tier draft --format hd --force 2>&1 | tail -1 >> /tmp/render42.log
cp out/work/seq/frame-009700-hd-draft.png /tmp/k-wounds-9700.png
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/render42.log
