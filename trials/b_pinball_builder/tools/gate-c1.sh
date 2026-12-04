cd /tmp/c1
npx vitest run tests/polish-ball.test.ts tests/polish-lamps.test.ts tests/film-cut.test.ts tests/pinball-stage-out.test.ts tests/polish-tug-strips.test.ts > /tmp/unit-c2c.log 2>&1; echo "RERUN5 EXIT $?"
bash /tmp/chain-c1.sh
