cd /home/user/workspace/wja-scratch/c8/wreck/clean-cb4
cp ../../wreck-wt/src/arena/wounds/*.ts src/arena/wounds/; cp ../../wreck-wt/tests/c8-wounds*.test.ts tests/
npx vitest run tests/c8-wounds*.test.ts --testTimeout 300000 > /tmp/wreck-cuet-before.log 2>&1; echo "EXIT $?" >> /tmp/wreck-cuet-before.log
git apply /home/user/.perplexity/attachments/a6211c1d335a408db5726d26b3b1efd1/boss-round1-cues-draft.patch; echo "APPLY EXIT $?" > /tmp/wreck-cuet-after.log
npx vitest run tests/c8-wounds*.test.ts --testTimeout 300000 >> /tmp/wreck-cuet-after.log 2>&1; echo "EXIT $?" >> /tmp/wreck-cuet-after.log
npx tsc --noEmit -p . > /tmp/wreck-cuet-tsc.log 2>&1; echo "TSC EXIT $?" >> /tmp/wreck-cuet-tsc.log
git apply -R /home/user/.perplexity/attachments/a6211c1d335a408db5726d26b3b1efd1/boss-round1-cues-draft.patch; echo "REVERT EXIT $?" >> /tmp/wreck-cuet-tsc.log
git checkout -- src/arena/wounds tests
rm -f src/arena/wounds/kept.ts src/arena/wounds/old.ts src/arena/wounds/reach.ts src/arena/wounds/seam.ts src/arena/wounds/smoke.ts tests/c8-wounds-heat.test.ts tests/c8-wounds-kept.test.ts tests/c8-wounds-smoke.test.ts tests/c8-wounds-things.test.ts
echo "CLEAN changed $(git status --short | wc -l)" >> /tmp/wreck-cuet-tsc.log
echo DONE >> /tmp/wreck-cuet-tsc.log
