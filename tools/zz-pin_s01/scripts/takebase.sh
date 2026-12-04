#!/bin/bash
# wiring's six steps: the base taken as files. usage: takebase.sh  (run in repo, clean tree)
set -e
cd /home/user/workspace/repo
[ -z "$(git status --short | grep -v '^??')" ] || { echo "TREE NOT CLEAN"; exit 1; }
git fetch -q origin "+refs/heads/wip/scene-pinball-2:refs/remotes/origin/wip/scene-pinball-2"
H=$(git rev-parse --short=8 refs/remotes/origin/wip/scene-pinball-2); echo "base $H"
git read-tree -u --reset refs/remotes/origin/wip/scene-pinball-2
git checkout HEAD -- src/scenes/pinball/s01/table.ts src/scenes/pinball/s01/ball.ts src/scenes/pinball/s01/hero.ts src/scenes/pinball/s01/effects.ts src/scenes/pinball/s01/cues.ts
git status --short | grep -v '^??' | head -40
echo $H > /tmp/base.head
