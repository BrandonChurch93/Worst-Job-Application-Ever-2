#!/usr/bin/env bash
cd /home/user/workspace/pv4
for R in "$@"; do
  A=${R%-*}; B=${R#*-}
  S=$(date +%s.%N)
  npm run -s film -- --first $A --last $B --format preview --tier draft --chunks-to /tmp/reh/pieces-dir > /tmp/reh/logs/film-$A-$B.log 2>&1
  RC=$?
  echo "FILM EXIT $RC range $A-$B wall $(echo "$(date +%s.%N) - $S" | bc) s" >> /tmp/reh/logs/film-$A-$B.log
  echo "done $A-$B $RC" >> /tmp/reh/logs/progress.txt
done
echo alldone >> /tmp/reh/logs/progress.txt
