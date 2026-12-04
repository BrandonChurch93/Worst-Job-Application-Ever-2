cd /home/user/workspace/wjae
sed -i '176a\      root.visible = false // TEST-LINE' src/arena/index.ts
npm run -s seq -- --first 9503 --last 9503 --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/9503-noarena /" >> /tmp/render15.log
cp out/work/seq/frame-009503-hd-draft.png /tmp/9503-noarena.png
sed -i '/TEST-LINE/d' src/arena/index.ts
for f in 8252 8258 8275 9055 9400 9200 9503; do
  npm run -s seq -- --first $f --last $f --tier draft --format hd --force 2>&1 | tail -1 | cut -c1-100 | sed "s/^/$f /" >> /tmp/render15.log
done
echo ALLDONE >> /tmp/render15.log
