#!/bin/bash
# lay.sh REF : lay my lens files of REF into join5 (after a clean restore)
cd /tmp/k1/join5 && git checkout -q -- src/scenes/fight || exit 9
for f in $(git -C /tmp/k1/fs ls-tree -r --name-only $1 src/scenes/fight | grep -E "(kit|s[0-9]-bars-[0-9-]+)/lens.ts$"); do git -C /tmp/k1/fs show $1:$f > $f || exit 8; done
git status --short | tr '\n' ' '; echo
