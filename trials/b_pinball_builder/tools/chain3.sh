cd /home/user/workspace/wjae
F=pipeline/change002/pinball-frames.mjs
node $F --at 20.80,20.8167,20.8333,20.85,20.9167,21.6167,21.65,21.6667 --format hd --name ring --tiles /tmp/hd9; echo "heat2 done $?"
cp /tmp/v/tshow.none2.ts src/table/show.ts
node $F --at 21.6167,21.65,21.6667 --format hd --name ring --tiles /tmp/dn-none; echo "none done $?"
cp /tmp/v/tshow.cur.ts src/table/show.ts
cp /tmp/fx.variant.ts src/table/real/lights/fx.ts
node $F --at 20.90,21.6167 --format preview --name arc --tiles /tmp/arc-new; echo "arcnew done $?"
cp /tmp/v/fx.cur.ts src/table/real/lights/fx.ts
node $F --at 20.90,21.6167,0,0.2,0.4,0.6,0.8,0.9833,41,41.2,41.4,41.6,41.8,41.9833 --format preview --name px --tiles /tmp/px-c; echo "px done $?"
