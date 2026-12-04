cd /home/user/workspace/wjae
rm -rf /tmp/b30 /tmp/a30
node pipeline/change002/pinball-frames.mjs --at 23.1334,23.1668,23.2001 --format hd --tier review --name a --tiles /tmp/b30 2>&1 | tail -1
sed -i 's/least: 0.2 }/least: 1e9 }/' src/table/real/lights/band.ts
node pipeline/change002/pinball-frames.mjs --at 23.1334,23.1668,23.2001 --format hd --tier review --name a --tiles /tmp/a30 2>&1 | tail -1
sed -i 's/least: 1e9 }/least: 0.2 }/' src/table/real/lights/band.ts
grep -c "least: 0.2 }" src/table/real/lights/band.ts
