#!/bin/bash
# usage: drawkeep.sh <log> <dest> frames...   (draws each draft frame in the current tree and copies it to dest at once)
log=$1; dest=$2; shift; shift
: > $log; mkdir -p $dest
free=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -d ' M')
if [ "$free" -lt 850 ]; then echo "DISK $free under 850, no draw" | tee -a $log; exit 1; fi
bad=0
for f in "$@"; do
  node tools/seq.mjs --first $f --last $f --tier draft --format hd --by shredder --force >> $log 2>&1 || { echo "FAIL $f" >> $log; bad=1; }
  cp out/work/seq/frame-00$f-hd-draft.png $dest/ || bad=1
done
echo "EXIT drawkeep $bad $(date -u)" >> $log
