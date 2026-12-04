cd /tmp/c8s-ring
for f in src/arena/lava/fire.ts src/arena/lava/index.ts; do cp /home/user/workspace/wjae/$f $f; done
: > /tmp/b172.log
draw() { # frame tag hit2 powerup
  sed -i "s/level: \[\['SLAM', 0\], \['HIT2', [0-9.]*\], \['POWERUP', [0-9.]*\]/level: [['SLAM', 0], ['HIT2', $3], ['POWERUP', $4]/" src/arena/lava/index.ts
  grep -c "'HIT2', $3\], \['POWERUP', $4\]" src/arena/lava/index.ts >> /tmp/b172.log
  npm run -s seq -- --first $1 --last $1 --tier draft --format hd --force >> /tmp/b172.log 2>&1
  mv out/work/seq/frame-0*${1}-hd-draft.png /tmp/s172-$1-$2.png 2>> /tmp/b172.log
}
draw 8500 a 0.2 0.34
draw 8500 b 0.55 0.62
draw 8500 c 0.8 0.86
cp /home/user/workspace/wjae/src/arena/lava/index.ts src/arena/lava/index.ts
echo ALLDONE >> /tmp/b172.log
