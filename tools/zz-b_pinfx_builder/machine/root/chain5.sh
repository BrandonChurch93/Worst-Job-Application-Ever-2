#!/bin/bash
cd /home/user/workspace/repo
echo LIVE; node pipeline/change002/pinfx-live.mjs --out /home/user/workspace/live-mine --against /home/user/workspace/live-base 2>&1 | tail -1 | cut -c1-200; echo "EXIT ${PIPESTATUS[0]}"
echo SAME; node pipeline/change002/pinball-live-same.mjs 2>&1 | tail -1 | cut -c1-200; echo "EXIT ${PIPESTATUS[0]}"
echo SUITE; npm test > /home/user/workspace/suite.log 2>&1; echo "EXIT $?"
echo DONE
