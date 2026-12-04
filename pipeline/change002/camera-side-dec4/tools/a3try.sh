# usage: a3try.sh "<A3 line content after 'A3: '>" [ONLY]
sed "s#^  A3: .*#  A3: $1,#" /tmp/k1/wwarn/src/boss/film/shots.ts > /tmp/k1/shots-try.ts
grep -n "^  A3:" /tmp/k1/shots-try.ts | cut -c1-300
cd /tmp/k1/wa9 && SHOTS=/tmp/k1/shots-try.ts npx rolldown -c /tmp/k1/zz-roll16.config.mjs > /tmp/k1/roll16.log 2>&1; echo "ROLL EXIT $?"
SHOTS=/tmp/k1/shots-try.ts ONLY=$2 node /tmp/k1/zz-a3.mjs 2>&1 | cut -c1-330
