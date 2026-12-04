cd /tmp/cc_w7
npx tsc --noEmit -p . > /tmp/sess/turn-tsc.log 2>&1; echo "TSC turn on EXIT $?"
R=/tmp/cc_w7/ node /tmp/sess/ord8.mjs t $(seq 10437 2 10701 | tr '\n' ' ') > /tmp/sess/turn-draw.log 2>&1; echo "DRAW turn EXIT $?"; rg -c "^FRAME" /tmp/sess/turn-draw.log
