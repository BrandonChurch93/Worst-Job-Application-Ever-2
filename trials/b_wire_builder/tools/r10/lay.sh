# usage: lay.sh ORDERFILE EXPECTED_END_TREE8 ; lays every piece of the order file as one commit each on /tmp/dr. ONLY on the Builder's word by id.
set -u
cd /tmp/dr; L=/tmp/r10/j18.log; A=/home/user/.perplexity/attachments; O=$1; WANT=$2
[ "$(git rev-parse --short=8 HEAD)" = a4eee659 ] && [ -z "$(git status --porcelain)" ] || { echo "EXIT lay-start-head-a4eee659-and-clean 1 $(date -u)" >> $L; exit 1; }
echo "EXIT lay-start-head-a4eee659-and-clean 0 $(date -u)" >> $L
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
n=0
while read p; do
  n=$((n+1)); full=$(md5sum < $A/$p | cut -c1-32); m=${full:0:8}
  s=$(grep "^$m	" /tmp/r10/lay-msgs.tsv | cut -f2)
  [ -n "$s" ] || { echo "EXIT lay-$n-no-message($m) 1 $(date -u)" >> $L; exit 1; }
  git apply --index $A/$p > /tmp/r10/lay-ap-$m.txt 2>&1; r=$?
  echo "EXIT lay-$n-apply($m) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
  files=$(git diff --cached --name-only | wc -l)
  printf '%s\n\nLaid whole as handed over, %s files. File %s, md5 %s.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$s" "$files" "$(basename $p)" "$full" > /tmp/r10/lay-msg.txt
  git commit -q -F /tmp/r10/lay-msg.txt; r=$?
  echo "EXIT lay-$n-commit($m, $(git rev-parse --short=8 HEAD)) $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
done < $O
t=$(git rev-parse HEAD^{tree} | cut -c1-8)
[ "$t" = "$WANT" ] && [ -z "$(git status --porcelain)" ]; echo "EXIT lay-end(pieces $n, head $(git rev-parse --short=8 HEAD), tree $t, wanted $WANT, work tree clean) $? $(date -u)" >> $L
