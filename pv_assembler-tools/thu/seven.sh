#!/bin/bash
# seven.sh TREE : the seven short sessions the Builder ordered at 12:20 AM MT Dec 3 (fresh session each: film frame 0, then A, then B; only B kept; rising order)
# run detached from anywhere; results in /tmp/seven/result.txt
T=$1; cd $T || exit 2
[ -e out/work/simcache ] && { echo "STOP: simcache present"; exit 2; }
R=/tmp/seven/result.txt; : > $R
echo "HEAD $(git rev-parse HEAD) status [$(git status --porcelain --untracked-files=no)] overlay md5 $(md5sum src/film-order.json | cut -c1-32) START $(date -u +%H:%M:%SZ)" >> $R
for p in "7720 10475" "8730 10475" "9796 10475" "9796 11300" "11224 11300" "11224 12300" "12226 12300"; do
  set -- $p; O=/tmp/seven/s-$1-$2; rm -rf $O; mkdir -p $O
  S=$(date +%s)
  node /tmp/share/slice7.mjs $O $2 $2 2 0 0,$1 > $O/draw.log 2>&1; X=$?
  f=$O/f-$(printf %05d $2).png
  echo "session (0, $1, $2): DRAW EXIT $X wall $(($(date +%s)-S)) s | fail lines $(grep -c 'FAILED\|GIVEN' $O/draw.log) | $2 md5 $(md5sum $f 2>/dev/null | cut -c1-32) sha256 $(sha256sum $f 2>/dev/null | cut -c1-64) | $(date -u +%H:%M:%SZ)" >> $R
  sleep 6; echo "   chrome left: $(pgrep -fc chrome)" >> $R
done
echo "END $(date -u +%H:%M:%SZ)" >> $R
