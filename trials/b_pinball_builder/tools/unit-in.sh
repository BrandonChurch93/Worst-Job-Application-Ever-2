# unit-in.sh TREE TAG : the unit set in a tree
cd $1
LAMPS_WAS=1 npx vitest run tests/table-*.test.ts tests/pinball*.test.ts tests/polish-*.test.ts tests/audio-*.test.ts tests/film-cut.test.ts tests/cursor-direct*.test.ts tests/machine-*.test.ts tests/b-pinball*.test.ts tests/step3-*.test.ts tests/pinfx.test.ts > /tmp/unit-$2.log 2>&1; echo "UNIT $2 EXIT $?"
