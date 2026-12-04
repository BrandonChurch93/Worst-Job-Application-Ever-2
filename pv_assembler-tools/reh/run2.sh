#!/usr/bin/env bash
until grep -q "^alldone" /tmp/reh/logs/progress.txt; do sleep 10; done
if [ -f /tmp/reh/logs/skip-own-boss ]; then echo "skipped own boss and decision" >> /tmp/reh/logs/progress.txt; exit 0; fi
sed -i 's/^alldone$/first-four-done/' /tmp/reh/logs/progress.txt
/tmp/reh/run.sh 7278-10436 10438-11330
