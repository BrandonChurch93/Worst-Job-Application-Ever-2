cd /home/user/workspace/wjae
for sw in "wreck.object.visible = false" "finish.object.visible = false"; do
python3 - "$sw" <<'P'
import sys
p='src/arena/index.ts'; s=open(p).read()
old="    finish.pose(view, light, o.beam)\n"
assert old in s
s=s.replace(old,old+"    "+sys.argv[1]+" // TESTLINE\n",1); open(p,'w').write(s)
P
npm run -s seq -- --first 9700 --last 9700 --tier draft --format hd --force 2>&1 | tail -1 >> /tmp/render41.log
cp out/work/seq/frame-009700-hd-draft.png "/tmp/k-$(echo $sw | cut -d. -f1)-9700.png"
sed -i '/TESTLINE/d' src/arena/index.ts
done
echo ALLDONE >> /tmp/render41.log
