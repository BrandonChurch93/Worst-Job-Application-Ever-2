# Job queue: one draw at a time. Jobs in /tmp/jobs.txt, one a line: "draw TREE TAG FRAME" or "sh COMMAND".
# Add with: flock /tmp/jobs.lock sh -c 'cat /tmp/new >> /tmp/jobs.txt'   (or put lines first). Stop after the current job: touch /tmp/jq.stop
while [ ! -f /tmp/jq.stop ]; do
  line=$(flock /tmp/jobs.lock sh -c 'head -1 /tmp/jobs.txt; sed -i 1d /tmp/jobs.txt')
  if [ -z "$line" ]; then sleep 5; continue; fi
  set -- $line
  if [ "$1" = "draw" ]; then
    if [ $(df --output=avail -m /tmp | tail -1) -lt 900 ]; then echo "$(date -u +%H:%M:%SZ) STOPPED under 900 MB free at: $line" >> /tmp/jq.log; flock /tmp/jobs.lock sh -c "{ echo '$line'; cat /tmp/jobs.txt; } > /tmp/jobs.tmp; mv /tmp/jobs.tmp /tmp/jobs.txt"; touch /tmp/jq.stop; break; fi
    cd $2 || continue
    rm -f out/work/seq/frame-0*-hd-draft.png out/work/seq/frame-0*-hd-draft.json
    echo "$line" > /tmp/jq.now
    npm run -s seq -- --first $4 --last $4 --step 1 --tier draft --format hd --force >> /tmp/jq-seq.log 2>&1; e=$?
    f=$(ls out/work/seq/frame-0*-hd-draft.png 2>/dev/null | head -1)
    if [ -n "$f" ]; then mv $f /tmp/s197-$4-$3.png; fi
    echo "$(date -u +%H:%M:%SZ) $line SEQ EXIT $e $( [ -n "$f" ] && echo written || echo NO-PICTURE )" >> /tmp/jq.log
    rm -f /tmp/jq.now
  elif [ "$1" = "sh" ]; then
    shift; echo "$line" > /tmp/jq.now; sh -c "$*" >> /tmp/jq-sh.log 2>&1; echo "$(date -u +%H:%M:%SZ) $line EXIT $?" >> /tmp/jq.log; rm -f /tmp/jq.now
  fi
done
echo "$(date -u +%H:%M:%SZ) queue stopped" >> /tmp/jq.log
