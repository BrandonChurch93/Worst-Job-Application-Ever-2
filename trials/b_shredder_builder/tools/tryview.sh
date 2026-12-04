#!/bin/bash
# usage (from wjae): tryview.sh <tag> "name:8 numbers" ... -- frames...
tag=$1; shift
f=src/pages/step1/resume/script.ts
cp $f /tmp/script.keep
while [ "$1" != "--" ]; do
python3 - "$1" <<'P'
import re,sys
p='src/pages/step1/resume/script.ts'; s=open(p).read()
n,v=sys.argv[1].split(':')
s2,c=re.subn(r'(\n  %s: \[)[^\]]*(\])'%n, lambda m: m.group(1)+v+m.group(2), s, count=1)
assert c==1; open(p,'w').write(s2)
P
shift; done; shift
mkdir -p ../scratch/try
for fr in "$@"; do
  node tools/seq.mjs --first $fr --last $fr --tier draft --format hd --by shredder --force > /tmp/try.log 2>&1 || echo "FAIL $fr"
  cp out/work/seq/frame-00$fr-hd-draft.png ../scratch/try/$tag-$fr.png
done
cp /tmp/script.keep $f
echo "EXIT tryview $tag $? $(date -u)"
