# usage: listrun.sh TREE TAG f1,f2,... [PRE|none] : one fresh session in TREE, pictures to /tmp/p197-<frame>-TAG.png
cd $1 || exit 1
if [ $(df --output=avail -m /tmp | tail -1) -lt 900 ]; then echo "$(date -u +%H:%M:%SZ) listrun NOT STARTED under 900 MB free: $*" >> /tmp/jq.log; exit 3; fi
node /tmp/probe/list.mjs $2 $3 $4 > /tmp/list-$2.log 2>&1; e=$?
echo "$(date -u +%H:%M:%SZ) listrun $* EXIT $e" >> /tmp/jq.log
exit $e
