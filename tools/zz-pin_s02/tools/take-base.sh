#!/bin/bash
# Wiring's six steps: the base taken as files in a plain commit. Usage: take-base.sh [extra files of other owners to keep from my head]
set -e
cd /home/user/workspace/repo
[ "$(git branch --show-current)" = "wip/pin_s02-2" ] || { echo "wrong branch"; exit 1; }
[ -z "$(git status --short | grep -v '^??')" ] || { echo "tree not clean"; exit 1; }
git fetch -q origin "+refs/heads/wip/scene-pinball-2:refs/remotes/origin/wip/scene-pinball-2"
H8=$(git rev-parse --short=8 origin/wip/scene-pinball-2)
git read-tree -u --reset origin/wip/scene-pinball-2
MINE="src/scenes/pinball/s02/table.ts src/scenes/pinball/s02/ball.ts src/scenes/pinball/s02/hero.ts src/scenes/pinball/s02/effects.ts src/scenes/pinball/s02/cues.ts src/scenes/pinball/kit/s02-standin.ts"
# My scratch folder (order 715) is tracked on my line and is no part of the base: it is kept from my head too.
KEEP=""; git cat-file -e HEAD:tools/zz-pin_s02 2>/dev/null && KEEP="tools/zz-pin_s02"
git checkout HEAD -- $MINE $KEEP "$@"
echo "base $H8 laid; changed against my head:"; git status --short | grep -v '^??' | head -40
echo "tsc:"; npx tsc --noEmit -p . 2>&1 | tail -6 | cut -c1-240
