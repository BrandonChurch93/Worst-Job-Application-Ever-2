cd /tmp/c8s-ring
FILES="src/arena/lava/fire.ts src/arena/lava/bar.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts src/arena/props.ts src/arena/finish.ts"
for f in $FILES; do cp /tmp/snap2/$f $f; done
npm run -s seq -- --first 9135 --last 9135 --tier final --format hd --force >> /tmp/b197.log 2>&1
mv out/work/seq/frame-0*9135-hd-final.png /tmp/s197-9135-finA.png
cp out/work/seq/seq-009135-009135-hd-final.json /tmp/finA-9135.json
touch /tmp/b333a.done
cp /tmp/snaplamp/index.ts src/arena/lava/index.ts
sed -i '/lamp-mark/d' src/arena/lava/index.ts
npm run -s seq -- --first 9135 --last 9135 --tier final --format hd --force >> /tmp/b197.log 2>&1
mv out/work/seq/frame-0*9135-hd-final.png /tmp/s197-9135-finB.png
cp out/work/seq/seq-009135-009135-hd-final.json /tmp/finB-9135.json
cp /tmp/snap2/src/arena/lava/index.ts src/arena/lava/index.ts
touch /tmp/b333.done
