#!/bin/bash
# usage: drawlist.sh <log> frames...
log=$1; shift
: > $log
for f in "$@"; do
  node tools/seq.mjs --first $f --last $f --tier draft --format hd --by shredder --force >> $log 2>&1 || echo "FAIL $f" >> $log
done
echo "EXIT drawlist $? $(date -u)" >> $log
