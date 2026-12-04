cd /home/user/workspace/wjae
: > /tmp/sw2.log
f=9620
sed -i '153a\      beyond.object.traverse((o) => { if ((o as THREE.Points).isPoints) o.visible = false }) // TESTLINE' src/arena/index.ts
npm run -s seq -- --first $f --last $f --tier draft --format hd --force >> /tmp/sw2.log 2>&1
cp out/work/seq/frame-00$f-hd-draft.png /tmp/sw-$f-skymotesoff.png
sed -i '/TESTLINE/d' src/arena/index.ts
echo ALLDONE >> /tmp/sw2.log
