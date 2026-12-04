#!/bin/bash
cd /home/user/workspace/pin741
npx vitest run tests/b-pinball-show.test.ts tests/b-pinball.test.ts tests/b-video.test.ts tests/config.test.ts tests/cut-of-build.test.ts tests/pinball-stage-out.test.ts tests/pinball-stage.test.ts tests/polish-ball.test.ts tests/polish-gate.test.ts tests/polish-lamps.test.ts tests/polish-port.test.ts tests/polish-save2.test.ts tests/table-runner-roll.test.ts tests/pinball.test.ts > /home/user/workspace/red-base.log 2>&1; echo "EXIT $?"
echo DONE
