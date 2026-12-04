#!/bin/bash
# slice5.sh (slice2 + film frame PRE drawn first in the session, not kept; PRE is the 6th word, 0 if left out, none for the old way)
# slice2.sh: one machine's part of the shared draw, drawn in ONE run: its own slice from a fresh start, then on through the neighbour's slice.
# Run from the root of a clean copy at the join id, node_modules in place, no out/work/simcache.
#   bash slice5.sh JOIN FIRST LAST THROUGH OVERLAYMD5 [PRE]     every second frame FIRST..LAST (own slice), then LAST+2..THROUGH (the neighbour's, drawn on). THROUGH = LAST: own slice only.
#   bash slice2.sh status FIRST                one line: how far it is
# HOLD A RUNNING COMMAND until done.txt is there (a machine stands still when its helper ends its turn):
#   until [ -f /tmp/slice-FIRST/done.txt ]; do sleep 15; done
HERE=$(cd "$(dirname "$0")" && pwd)
if [ "$1" = status ]; then O=${OUTROOT:-/dev/shm/p55}/slice-$2; echo "$(date -u +%H:%M:%SZ) pictures $(ls $O/frames 2>/dev/null | grep -c 'png$') | $(grep '^frame' $O/draw.log 2>/dev/null | tail -1) | fail lines $(grep -c 'FAILED\|GIVEN' $O/draw.log 2>/dev/null) | free $(df -BM --output=avail /tmp | tail -1 | tr -d ' ') | $(cat $O/done.txt 2>/dev/null)"; exit 0; fi
WANT=$1; FIRST=$2; LAST=$3; THRU=$4; PRE=${6:-0}; O=${OUTROOT:-/dev/shm/p55}/slice-$FIRST   # $5 = md5 of the overlay copied over src/film-order.json (none: the copy must be clean)
HEAD=$(git rev-parse HEAD)
[ "$HEAD" = "$WANT" ] || { echo "STOP: head $HEAD is not $WANT"; exit 2; }
OVMD5=$5; CH=$(git status --porcelain --untracked-files=no)
if [ -z "$OVMD5" ]; then [ -z "$CH" ] || { echo "STOP: the copy has changed files"; exit 2; }
else
  [ "$CH" = " M src/film-order.json" ] || { echo "STOP: the tracked files that differ must be exactly src/film-order.json; git status says: $CH"; exit 2; }
  GOT=$(md5sum src/film-order.json | cut -c1-32); [ "$GOT" = "$OVMD5" ] || { echo "STOP: src/film-order.json has md5 $GOT, the overlay named with the join has $OVMD5"; exit 2; }
fi
[ -e out/work/simcache ] && { echo "STOP: out/work/simcache is present (draw without checkpoints)"; exit 2; }
FREE=$(df -BM --output=avail /tmp | tail -1 | tr -d ' M'); [ "$FREE" -ge 850 ] || { echo "STOP: only ${FREE}M free, 850M wanted"; exit 2; }
rm -rf $O; mkdir -p $O/frames
echo "START $(date -u +%H:%M:%SZ) own $FIRST-$LAST through $THRU head $HEAD overlay md5 ${OVMD5:-none} first in the session: film frame $PRE (not kept) host $(hostname) cores $(nproc) load $(cut -d' ' -f1-3 /proc/loadavg) free ${FREE}M" | tee $O/start.txt
S=$(date +%s)
node $HERE/slice4.mjs $O/frames $FIRST $THRU 2 0 $PRE > $O/draw.log 2>&1; X=$?
W=$(($(date +%s)-S))
film() { # first last name : clips of at most 200 pictures each, so that no file passes 50 MiB
  rm -rf $O/seq; mkdir -p $O/seq; i=0; MISS=0
  for f in $(seq $1 2 $2); do p=$O/frames/f-$(printf %05d $f).png; if [ -s $p ]; then ln -s $p $O/seq/$(printf %05d $i).png; i=$((i+1)); else MISS=$((MISS+1)); fi; done
  OUT="pictures $i missing $MISS"
  if [ $MISS -eq 0 ]; then part=1; s=0
    while [ $s -lt $i ]; do n=$O/$3-p$part.mp4
      ffmpeg -nostdin -v error -y -framerate 30 -start_number $s -i $O/seq/%05d.png -frames:v 200 -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -g 30 $n; M=$?
      OUT="$OUT | $(basename $n) FILM EXIT $M $(stat -c %s $n 2>/dev/null) bytes sha256 $(sha256sum $n 2>/dev/null | cut -c1-64)"
      [ "$(stat -c %s $n 2>/dev/null || echo 0)" -gt 52428800 ] && OUT="$OUT OVER 50 MiB"
      s=$((s+200)); part=$((part+1)); done
  fi
  echo "$OUT"
}
( cd $O/frames && for f in $(seq $FIRST 2 $THRU); do n=f-$(printf %05d $f).png; [ -s $n ] && echo "$f $(sha256sum $n | cut -c1-64)"; done ) > $O/sha256-$FIRST-$THRU.txt
F1=$(film $FIRST $LAST own-$FIRST-$LAST); F2=""
[ "$THRU" -gt "$LAST" ] && F2=$(film $((LAST+2)) $THRU through-$((LAST+2))-$THRU)
# the pictures themselves at both ends, for the seam count px by px: the first 10 own pictures and the pictures drawn on
( cd $O/frames && tar -cf $O/first10-$FIRST.tar $(for f in $(seq $FIRST 2 $((FIRST+18))); do n=f-$(printf %05d $f).png; [ -s $n ] && echo $n; done) )
[ "$THRU" -gt "$LAST" ] && ( cd $O/frames && tar -cf $O/on-$((LAST+2))-$THRU.tar $(for f in $(seq $((LAST+2)) 2 $THRU); do n=f-$(printf %05d $f).png; [ -s $n ] && echo $n; done) )
SLOW=$(awk '/^frame/{if($3>120)c++}END{print c+0}' $O/draw.log)
echo "DONE $(date -u +%H:%M:%SZ) own $FIRST-$LAST through $THRU | $(grep -m1 "^pre:" $O/draw.log || echo "pre: none drawn") | sha256 lines $(wc -l < $O/sha256-$FIRST-$THRU.txt) of $(( (THRU-FIRST)/2+1 )) | DRAW EXIT $X wall $W s | fail lines $(grep -c 'FAILED\|GIVEN' $O/draw.log) | second tries $(grep -c 'SECOND TRY' $O/draw.log) | pictures over 120 s: $SLOW | $F1 | $F2 | head $HEAD overlay md5 ${OVMD5:-none} first in the session: film frame $PRE (not kept) host $(hostname) cores $(nproc)" | tee $O/done.txt
echo "SEND to the preview helper as mail attachments (at most 10 files a mail, a second mail if more): $(ls $O/done.txt $O/sha256-$FIRST-$THRU.txt $O/*.mp4 $O/*.tar | tr '\n' ' ')"
