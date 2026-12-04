cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/index.ts src/arena/lava/under.ts src/arena/ground.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b176.log
draw() {
  sed -i "s/bounce: { power: [0-9.]*,/bounce: { power: $2,/" src/arena/lava/index.ts
  npm run -s seq -- --first 8500 --last 8500 --tier draft --format hd --force >> /tmp/b176.log 2>&1
  mv out/work/seq/frame-0*8500-hd-draft.png /tmp/s176-8500-$1.png 2>> /tmp/b176.log
}
draw a 0.3
draw b 0.7
cp /home/user/workspace/wjae/src/arena/lava/index.ts src/arena/lava/index.ts
echo ALLDONE >> /tmp/b176.log
