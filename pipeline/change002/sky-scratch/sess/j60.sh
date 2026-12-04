cd /tmp/cc_w7
ROW88_OUT=/tmp/sess/ls-$1.txt npx vitest run tests/zz-row88.test.ts > /tmp/sess/$1-ls.log 2>&1; echo "SHAPES $1 EXIT $?"; md5sum /tmp/sess/ls-$1.txt
shift; tag=$1; shift
R=/tmp/cc_w7/ node /tmp/sess/ord8.mjs $tag "$@" 2>&1 | tail -12
