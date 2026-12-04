set -o pipefail
L=/tmp/r10/sw/sw.log
cd /tmp/int || exit 1
[ "$(git -C /tmp/dr rev-parse HEAD)" = 5d9ecfe9e6eef910061f08a75da915d80c950fb7 ] || { echo "STOP head moved" >> $L; exit 1; }
cp src/film-order.json /tmp/r10/sw/seven-kept.json
for k in off; do
  cp /tmp/r10/sw/$k.json src/film-order.json
  npx vitest run $(cat /tmp/r10/red-j17-filelist.txt) > /tmp/r10/sw/red-$k.txt 2>&1
  echo "EXIT red66-$k $? $(date -u)" >> $L
done
cp /tmp/r10/sw/seven-kept.json src/film-order.json
echo "EXIT restored $(git -C /tmp/dr show 5d9ecfe9:src/film-order.json | cmp - src/film-order.json && echo same) $(date -u)" >> $L
