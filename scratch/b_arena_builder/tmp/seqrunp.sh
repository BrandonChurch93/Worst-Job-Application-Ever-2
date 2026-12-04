# usage: seqrun.sh TREE TAG FIRST LAST STEP : one run of the draw tool over several frames, each moved out to /tmp/s197-FRAME-TAG.png
cd $1 || exit 1
if [ $(df --output=avail -m /tmp | tail -1) -lt 900 ]; then echo "$(date -u +%H:%M:%SZ) seqrunp NOT STARTED under 900 MB free: $*" >> /tmp/jq.log; exit 3; fi
rm -f out/work/seq/frame-0*-preview-draft.png out/work/seq/frame-0*-preview-draft.json
npm run -s seq -- --first $3 --last $4 --step $5 --tier draft --format preview --force >> /tmp/jq-seq.log 2>&1; e=$?
n=0
for f in out/work/seq/frame-0*-preview-draft.png; do [ -f "$f" ] || continue; k=$(basename $f | sed 's/frame-0*\([0-9]*\)-.*/\1/'); mv $f /tmp/p197-$k-$2.png; n=$((n+1)); done
echo "$(date -u +%H:%M:%SZ) seqrunp $* SEQ EXIT $e, $n pictures moved out" >> /tmp/jq.log
exit $e
