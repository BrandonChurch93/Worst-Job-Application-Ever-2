cd /home/user/workspace/pin741; L=src/table/real/lights/pinfx.ts; O=../tmp/lights.169.ts
FIRE='s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/'
AIR='s/  b.mesh.visible = n > 0/  b.mesh.visible = false/'
FLOOR='s/  f.mesh.visible = n > 0/  f.mesh.visible = false/'
one(){ cp $O $L; [ -n "$2" ] && sed -i "$2" $L; node pipeline/change002/pinfx-dbg.mjs --event drain --frames $F --format preview --columns 1 --keep --name al_$1 >../alone_$1.log 2>&1; echo "$1 $? $(grep PROBLEMS ../alone_$1.log | cut -c1-100)"; }
F=${1:-6914}
# on: drawn already
one off "$FIRE; $AIR; $FLOOR"
one fire "$AIR; $FLOOR"
one air "$FIRE; $FLOOR"
one floor "$FIRE; $AIR"
cp $O $L
echo "DONE 0"
