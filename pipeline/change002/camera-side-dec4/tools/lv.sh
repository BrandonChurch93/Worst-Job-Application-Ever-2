cd /home/user/workspace/wja
echo "START $(git rev-parse --short=8 HEAD)"
node pipeline/change002/zz-power.mjs --only hold --place $1 --tag $2 --raw /tmp/k1/live 2>&1 | rg "SLABS|SHOT|Error|error" | cut -c1-300; echo "LIVE EXIT ${PIPESTATUS[0]}"
echo CHAIN DONE
