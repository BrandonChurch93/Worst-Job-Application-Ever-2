# usage: mkpatch.sh <tree> <out.diff> <file>...   (against 91e79041 of /tmp/p18)
T=$1; O=$2; shift 2
B=/tmp/sess/s95/base; rm -rf $B; mkdir -p $B; : > $O
for f in "$@"; do
  if git -C /tmp/p18 cat-file -e 91e79041:$f 2>/dev/null; then
    mkdir -p $B/$(dirname $f); git -C /tmp/p18 show 91e79041:$f > $B/$f
    if ! cmp -s $B/$f $T/$f; then echo "diff --git a/$f b/$f" >> $O; diff -u --label a/$f --label b/$f $B/$f $T/$f >> $O; fi
  else
    echo "diff --git a/$f b/$f" >> $O; echo "new file mode 100644" >> $O; diff -u --label /dev/null --label b/$f /dev/null $T/$f >> $O
  fi
done
V=/tmp/sess/s95/verify; rm -rf $V; mkdir -p $V
for f in "$@"; do if [ -e $B/$f ]; then mkdir -p $V/$(dirname $f); cp $B/$f $V/$f; fi; done
(cd $V && git apply --check $O && git apply $O && echo "applies clean on the files of 91e79041") 
for f in "$@"; do cmp -s $V/$f $T/$f || echo "DIFFERS after apply: $f"; done
wc -lc $O; md5sum $O
