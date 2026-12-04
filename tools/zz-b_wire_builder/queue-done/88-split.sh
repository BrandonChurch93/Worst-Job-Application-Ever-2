L=/tmp/r10/j18.log
G="git -C /tmp/dr"
T=/tmp/j16on
sync() { for f in $($G diff --name-only --diff-filter=AM $1 $2 -- src tests tools); do mkdir -p $T/$(dirname $f); $G show $2:$f > $T/$f.tmpx && mv $T/$f.tmpx $T/$f; done; for f in $($G diff --name-only --diff-filter=D $1 $2 -- src tests tools); do rm -f $T/$f; done; bad=0; for f in $($G diff --name-only --diff-filter=AM $1 $2 -- src tests tools); do [ "$($G rev-parse $2:$f)" = "$(git hash-object $T/$f)" ] || bad=1; done; echo "EXIT split-sync-$2 $bad $(date -u)" >> $L; return $bad; }
guard() { avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 850 ] && { echo "STOP disk $avail $(date -u)" >> $L; return 9; }; return 0; }
guard || exit 9
cd $T && node scratch-frames.mjs --frames 10240,10250,10260,10270,10280,10290,10300,10310,10320,10330,10340,10350,10360,10370 --out /tmp/fl/split/tip --format preview --tier draft > /tmp/r10/split-tip.txt 2>&1; echo "EXIT split-tip $? $(date -u)" >> $L
guard && { cd /tmp/wjae-j13 && node /tmp/fl/sf-cb.mjs --frames 10240,10260,10280,10300,10320,10340,10360 --out /tmp/fl/split/cb --format preview --tier draft > /tmp/r10/split-cb.txt 2>&1; echo "EXIT split-cb $? $(date -u)" >> $L; }
CUR=89c9f672
for C in e47c984d f292120d 4e5a75d7 b1ea1827 3fd15acc 7cbd4bb4 93bd963d 91e46bae 4426341e 8e5467a5 fc84fe1b 3e9d843e efccfe7c; do
  [ -f /tmp/fl/qrun.stop ] && break
  guard || break
  sync $CUR $C || break
  CUR=$C
  cd $T && node scratch-frames.mjs --frames 10250,10310,10370 --out /tmp/fl/split/$C --format preview --tier draft > /tmp/r10/split-$C.txt 2>&1; echo "EXIT split-$C $? $(date -u)" >> $L
  python3 /tmp/fl/scr/cropdir.py /tmp/fl/split/$C
done
sync $CUR 89c9f672
$G ls-tree -r 89c9f672 -- src tests tools content config package.json tsconfig.json index.html | awk '{print $3"  "$4}' > /tmp/r10/want.txt
(cd $T && awk '{print $2}' /tmp/r10/want.txt | xargs git hash-object 2>&1 | paste - <(awk '{print $2}' /tmp/r10/want.txt) | awk '{print $1"  "$2}') > /tmp/r10/have.txt
cmp -s /tmp/r10/want.txt /tmp/r10/have.txt; echo "EXIT split-back-to-tip $? $(date -u)" >> $L
