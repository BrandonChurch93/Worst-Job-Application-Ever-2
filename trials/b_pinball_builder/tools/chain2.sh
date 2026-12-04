cd /home/user/workspace/wjae
F=pipeline/change002/pinball-frames.mjs
node $F --at 20.80,20.8167,20.8333,20.85,20.9167,21.6167 --format hd --name heat --tiles /tmp/hd8; echo "heat done $?"
node $F --at 21.6167,21.65,21.6667 --format hd --tier review --name ring --tiles /tmp/rr-new; echo "new done $?"
cp /tmp/v/tshow.none.ts src/table/show.ts
node $F --at 21.6167,21.65,21.6667 --format hd --tier review --name ring --tiles /tmp/rr-none; echo "none done $?"
cp /tmp/v/tshow.new.ts src/table/show.ts
cp /tmp/v/index.old.ts src/pages/step3/index.ts
node $F --at 21.6167,21.65,21.6667 --format hd --tier review --name ring --tiles /tmp/rr-old; echo "old done $?"
cp /tmp/v/index.new.ts src/pages/step3/index.ts
