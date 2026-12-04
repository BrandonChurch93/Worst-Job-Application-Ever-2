cd /home/user/workspace/wjae
F=pipeline/change002/pinball-frames.mjs
node $F --at 20.90,21.6167,21.65,21.6667 --format hd --name ring --tiles /tmp/hd11; echo "with done $?"
cp /tmp/v/tshow.none2.ts src/table/show.ts
node $F --at 21.6167,21.65,21.6667 --format hd --name ring --tiles /tmp/dn-none2; echo "none done $?"
cp /tmp/v/tshow.cur.ts src/table/show.ts
node $F --at 0,0.2,0.4,0.6,0.8,0.9833,41,41.2,41.4,41.6,41.8,41.9833 --format preview --name px --tiles /tmp/px-d; echo "px done $?"
