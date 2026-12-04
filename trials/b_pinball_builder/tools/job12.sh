cd /home/user/workspace/wjae
npx tsc --noEmit -p . || { echo "TSC FAILED"; exit 9; }
LAMPS_WAS=1 npx vitest run tests/table-*.test.ts tests/pinball*.test.ts tests/polish-*.test.ts tests/audio-*.test.ts tests/film-cut.test.ts tests/cursor-direct*.test.ts tests/machine-*.test.ts tests/b-pinball*.test.ts tests/step3-*.test.ts tests/pinfx.test.ts > /tmp/unit.log 2>&1; echo "UNIT EXIT $?"
bash /tmp/chain.sh
rm -rf /tmp/l12
node pipeline/change002/pinball-frames.mjs --at 35.8501,35.9168 --format hd --tier review --name g --tiles /tmp/l12 | tail -1; echo "LAMP RENDER EXIT ${PIPESTATUS[0]}"
