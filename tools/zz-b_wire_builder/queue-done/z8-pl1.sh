L=/tmp/r10/j18.log
G="git -C /tmp/dr"
TIP=a4eee659
BASE=bd814772
T=pl1
WP=/home/user/.perplexity/attachments/1ba38880193b42c988830d979bebd3f0/order674-wreck-narrow-clock-line-on-bd814772.patch
WMD=3270cd318cbf9e0724ff2597ad10fb18
L2=/home/user/.perplexity/attachments/d85bcb1a7f1e4ae29792c7346c302474/order674-camera-row-L2-fade-held-to-the-cut-on-bd814772.patch
OV=/tmp/r10/sw/seven-wait-email-tempo.json
LIST1=11340,11500,11604,11608,11670,12420,12500,12700,12894
LIST2=11604,11608,11670,12700
S670=79dd2933b661c2af4b1fe2c259a840e5efc94eec8dea31f1c1371c95a030fa40
S700=cc735f8ed244c69811eb7516b90ec43cb6f9b859c1026930f46a817ffda9f22f
free() { df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9; }
[ "$(free)" -lt 850 ] && { echo "STOP sd-$T disk $(free) $(date -u)" >> $L; exit 9; }
[ "$(md5sum < $WP | cut -c1-32)" = "$WMD" ] && [ "$(md5sum < $L2 | cut -c1-32)" = 901d818b6f819582b29549ba6aa62daa ] && [ "$(md5sum < $OV | cut -c1-32)" = 8c0d9379142c3c94d1e700f8ce512f82 ]; r=$?
echo "EXIT sd-$T-md5(wreck patch ${WMD:0:8}, row L2 901d818b, overlay 8c0d9379) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
mk() { n=$1; shift; I=/tmp/r10/idx-$T-$n.tmp; rm -f $I; GIT_INDEX_FILE=$I $G read-tree $BASE || return 1; for p in "$@"; do GIT_INDEX_FILE=$I $G apply --cached "$p" || return 1; done; GIT_INDEX_FILE=$I $G write-tree; }
N1=$(mk N1) && W1=$(mk W1 $WP) && N2=$(mk N2 $L2) && W2=$(mk W2 $L2 $WP); r=$?
echo "EXIT sd-$T-trees(N1 ${N1:0:8} Thursday's; W1 ${W1:0:8} with the wreck's line; N2 ${N2:0:8} with row L2; W2 ${W2:0:8} with row L2 and the wreck's line; scratch indexes, no commit) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
[ "${N1:0:8}" = b871dd22 ] || { echo "STOP sd-$T N1 is ${N1:0:8}, not b871dd22 $(date -u)" >> $L; exit 1; }
cd /tmp/j16on
git ls-tree -r --name-only $TIP -- src tools content > /tmp/r10/sd-$T-files.txt
same() { ok=0; while read f; do [ -f "$f" ] && [ "$($G rev-parse $TIP:$f)" = "$(git hash-object $f)" ] || { ok=1; echo "$f" >> /tmp/r10/sd-$T-notsame.txt; }; done < /tmp/r10/sd-$T-files.txt; return $ok; }
rm -f /tmp/r10/sd-$T-notsame.txt; same; r=$?; echo "EXIT sd-$T-draw-tree-is-$TIP(all files of src,tools,content by hash) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
ov8=$(md5sum < $OV | cut -c1-8)
lay() { n=$1; tree=$2; C=/tmp/r10/sd-$T-$n-changed.txt; $G diff --no-renames --name-status $TIP $tree -- src tools content > $C; bad=0
  while read s f; do
    if [ "$s" = D ]; then mkdir -p /tmp/r10/sd-$T-$n-gone/$(dirname $f); mv $f /tmp/r10/sd-$T-$n-gone/$f; else mkdir -p $(dirname $f); $G show $tree:$f > $f.tmpx && mv $f.tmpx $f; [ "$($G rev-parse $tree:$f)" = "$(git hash-object $f)" ] || bad=1; fi
  done < $C
  cp $OV src/film-order.json
  echo "EXIT sd-$T-$n-laid(${tree:0:8}, $(wc -l < $C) files of src,tools,content changed from $TIP) $bad $(date -u)" >> $L; return $bad; }
rest() { n=$1; C=/tmp/r10/sd-$T-$n-changed.txt
  cp /tmp/r10/sw/off-j23.json src/film-order.json
  while read s f; do
    if $G cat-file -e $TIP:$f 2>/dev/null; then $G show $TIP:$f > $f.tmpx && mv $f.tmpx $f; else mkdir -p /tmp/r10/sd-$T-$n-added/$(dirname $f); [ -f $f ] && mv $f /tmp/r10/sd-$T-$n-added/$f; fi
  done < $C
  rm -f /tmp/r10/sd-$T-notsame.txt; same; r=$?; echo "EXIT sd-$T-$n-draw-tree-restored-$TIP(all files by hash) $r $(date -u)" >> $L; return $r; }
draw() { w=$1; X=$2; what=$3
  [ "$(free)" -lt 800 ] && { echo "STOP sd-$T-$w disk $(free) $(date -u)" >> $L; return 9; }
  rm -rf /tmp/fl/sd-$T-$w
  node scratch-frames.mjs --frames $X --out /tmp/fl/sd-$T-$w --format preview --tier draft > /tmp/r10/sd-$T-$w.txt 2>&1; r=$?
  echo "EXIT sd-$T-$w($what, overlay $ov8, played $X in that order, fresh session, draft) $r $(date -u)" >> $L; return $r; }
sum() { sha256sum < $1 | cut -c1-64; }
halt=0
# SET 1: Thursday's version alone. Without first (the tooth), then with.
lay N1 $N1 && draw 1N $LIST1 "set 1 WITHOUT: Thursday's settings drawn by wiring, tree ${N1:0:8}"; r=$?; rest N1 || exit 1
[ $r = 0 ] && [ "$(sum /tmp/fl/sd-$T-1N/f011670.png)" = $S670 ] && [ "$(sum /tmp/fl/sd-$T-1N/f012700.png)" = $S700 ]; r=$?
echo "EXIT sd-$T-set1-tooth(without side: 11670 is 79dd2933 and 12700 is cc735f8e) $r $(date -u)" >> $L; [ $r = 0 ] || halt=1
if [ $halt = 0 ]; then
  lay W1 $W1 && draw 1Wa 11670 "set 1 WITH the wreck's line, alone, first: tree ${W1:0:8}" && draw 1Wb 11670 "set 1 WITH the wreck's line, alone, second: tree ${W1:0:8}" && draw 1W $LIST1 "set 1 WITH the wreck's line: tree ${W1:0:8}"; r=$?; rest W1 || exit 1
  [ $r = 0 ] || halt=1
fi
# SET 2: Thursday's version plus row L2 on both sides. Without twice first.
if [ $halt = 0 ]; then
  lay N2 $N2 && draw 2Na $LIST2 "set 2 WITHOUT, first: Thursday's plus row L2, tree ${N2:0:8}" && draw 2Nb $LIST2 "set 2 WITHOUT, second: Thursday's plus row L2, tree ${N2:0:8}"; r=$?; rest N2 || exit 1
  g=0; for f in 11604 11608 11670 12700; do [ "$(sum /tmp/fl/sd-$T-2Na/f0$f.png)" = "$(sum /tmp/fl/sd-$T-2Nb/f0$f.png)" ] || g=1; done
  [ $r = 0 ] && [ $g = 0 ] && [ "$(sum /tmp/fl/sd-$T-2Na/f012700.png)" = $S700 ]; r=$?
  echo "EXIT sd-$T-set2-ground(without side twice: four frames one sum each, and 12700 is cc735f8e) $r $(date -u)" >> $L; [ $r = 0 ] || halt=1
fi
if [ $halt = 0 ]; then
  lay W2 $W2 && draw 2W $LIST2 "set 2 WITH the wreck's line: Thursday's plus row L2, tree ${W2:0:8}"; r=$?; rest W2 || exit 1
  [ $r = 0 ] || halt=1
fi
echo "EXIT sd-$T-whole(halt $halt: 0 means every set drawn and both grounds held) $halt $(date -u)" >> $L
