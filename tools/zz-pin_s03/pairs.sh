cd /tmp/scr
for a in 386 389 395 403 411; do node tools/scene-frames.mjs --scene pinball --from $a --to $((a+1)) --step 1 --out /tmp/x720b 2>&1 | grep -E "drew|Error" ; done
echo ALLDONE
