# sh /tmp/six.sh TREE TAG FIRST LAST STEP MID LOG
cd $1 || exit 1
rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json
if [ $(df --output=avail -m /tmp | tail -1) -lt 800 ]; then echo "STOPPED: under 800 MB free" > /tmp/six.stop; exit 1; fi
( npm run -s seq -- --first $3 --last $4 --step $5 --tier draft --format hd --force >> $7 2>&1; echo "SEQ EXIT $?" >> $7; touch /tmp/six.$2.end ) &
mv1() { for f in out/work/seq/frame-0*-hd-draft.png; do [ -f "$f" ] || continue; n=$(echo $f | sed 's/.*frame-0*\([0-9]*\)-hd.*/\1/'); [ "$n" = "$6x" ] && continue; [ "$1" = "all" ] || [ "$n" != "$MID" ] || continue; mv $f /tmp/s197-$n-$TAG.png; done; }
TAG=$2; MID=$6
until [ -f /tmp/six.$2.end ]; do sleep 5; mv1 some; done
mv1 all
touch /tmp/six.$2.done
