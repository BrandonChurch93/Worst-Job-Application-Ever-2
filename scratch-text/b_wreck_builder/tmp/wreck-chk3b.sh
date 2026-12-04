# the wreck helper: patches 1 and 3b on the clean copy of the join cb4be3a6: type check, the new test, the wounds' own cut tests; then the join's files back.
C=/home/user/workspace/wja-scratch/c8/wreck/clean-cb4; E=/home/user/workspace/wja-scratch/c8/wreck/b2/e; A=/home/user/workspace/wja-scratch/c8/wreck/b2/a
cd $C; md5sum src/arena/wounds/cuts.ts src/arena/wounds/stands.ts | cut -c1-70
cp $E/src/arena/wounds/cuts.ts src/arena/wounds/cuts.ts; cp $E/src/arena/wounds/stands.ts src/arena/wounds/stands.ts; cp $E/tests/c8-wounds-top.test.ts tests/c8-wounds-top.test.ts
node_modules/.bin/tsc --noEmit -p . > /tmp/wreck-r2/tsc-3b.log 2>&1; echo "EXIT $?" >> /tmp/wreck-r2/tsc-3b.log; echo "TSC:"; tail -2 /tmp/wreck-r2/tsc-3b.log | cut -c1-200
node_modules/.bin/vitest run tests/c8-wounds-top.test.ts > /tmp/wreck-r2/top-clean.log 2>&1; echo "EXIT $?" >> /tmp/wreck-r2/top-clean.log; echo "TOP TEST:"; sed 's/\x1b\[[0-9;]*m//g' /tmp/wreck-r2/top-clean.log | grep -E "Tests |EXIT" | cut -c1-200
node_modules/.bin/vitest run tests/c8-wounds.test.ts tests/c8-wounds-feet.test.ts tests/c8-wounds-button.test.ts > /tmp/wreck-r2/wounds-clean-3b.log 2>&1; echo "EXIT $?" >> /tmp/wreck-r2/wounds-clean-3b.log; echo "WOUNDS, FEET, BUTTON with 1 and 3b:"; sed 's/\x1b\[[0-9;]*m//g' /tmp/wreck-r2/wounds-clean-3b.log | grep -E "Tests |EXIT|^ (×|✗|FAIL)|FAIL " | cut -c1-220
cp $A/src/arena/wounds/cuts.ts src/arena/wounds/cuts.ts; cp $A/src/arena/wounds/stands.ts src/arena/wounds/stands.ts; rm tests/c8-wounds-top.test.ts
node_modules/.bin/vitest run tests/c8-wounds.test.ts tests/c8-wounds-feet.test.ts tests/c8-wounds-button.test.ts > /tmp/wreck-r2/wounds-clean-0.log 2>&1; echo "EXIT $?" >> /tmp/wreck-r2/wounds-clean-0.log; echo "THE SAME THREE on the join's own files:"; sed 's/\x1b\[[0-9;]*m//g' /tmp/wreck-r2/wounds-clean-0.log | grep -E "Tests |EXIT|FAIL " | cut -c1-220
md5sum src/arena/wounds/cuts.ts src/arena/wounds/stands.ts | cut -c1-70; git -C $C status --short 2>/dev/null | head -5
echo "ALL DONE $(TZ=America/Boise date +'%I:%M %p MT')"
