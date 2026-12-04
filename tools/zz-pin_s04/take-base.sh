#!/bin/bash
# The base taken as FILES (wiring's six steps). Run in the clone on wip/pin_s04-2 with a clean tree.
set -e
cd /home/user/workspace/film
[ "$(git rev-parse --abbrev-ref HEAD)" = "wip/pin_s04-2" ]
[ -z "$(git status --short | grep -v '^??')" ]
git fetch -q origin "+refs/heads/wip/scene-pinball-2:refs/remotes/origin/wip/scene-pinball-2"
git read-tree -u --reset origin/wip/scene-pinball-2
git checkout HEAD -- src/scenes/pinball/kit/standin-s04-take.ts src/scenes/pinball/kit/standin-s04.ts src/scenes/pinball/s04/table.ts src/scenes/pinball/s04/ball.ts src/scenes/pinball/s04/effects.ts src/scenes/pinball/s04/hero.ts src/scenes/pinball/s04/cues.ts
git rev-parse --short=8 origin/wip/scene-pinball-2
git status --short | head -40
