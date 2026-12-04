# usage: chk.sh ORDERFILE TAG ; applies every piece of the order file on a copy of the index of a4eee659, logs an EXIT line each
cd /tmp/dr; L=/tmp/r10/j18.log; A=/home/user/.perplexity/attachments; O=$1; T=$2
I=/tmp/r10/idx-$T.tmp; cp "$(git rev-parse --git-dir)/index" $I; bad=0
while read p; do m=$(md5sum < $A/$p | cut -c1-8); GIT_INDEX_FILE=$I git apply --cached $A/$p > /tmp/r10/ap-$T-$m.txt 2>&1; r=$?; [ $r = 0 ] || bad=1; echo "EXIT fit-$T(a4eee659, +$m) $r $(date -u)" >> $L; done < $O
echo "pieces $(wc -l < $O); not fitting $(grep -c "EXIT fit-$T(a4eee659, +[0-9a-f]*) [^0]" $L); end tree $(GIT_INDEX_FILE=$I git write-tree | cut -c1-8); HEAD $(git rev-parse --short=8 HEAD); work tree changes $(git status --short | wc -l)"
grep "EXIT fit-$T(" $L | awk '{print $3, $4}' | tr '\n' ' '; echo
