cd /home/user/workspace/pin741; L=src/table/real/lights/pinfx.ts; O=../tmp/lights.167.ts; C=src/table/pinfx.ts; CO=../tmp/consts.167.ts
FIRE='s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/'
FLOOR='s/  f.mesh.visible = n > 0/  f.mesh.visible = false/'
F=${1:-6914}
cp $O $L; cp $CO $C; sed -i "$FIRE; $FLOOR" $L; sed -i 's/^  puffs: 6,/  puffs: 0,/' $C
node pipeline/change002/pinfx-dbg.mjs --event drain --frames $F --format preview --columns 1 --keep --name al_nopuff >../alone_nopuff.log 2>&1; echo "nopuff $? $(grep PROBLEMS ../alone_nopuff.log | cut -c1-100)"
cp $O $L; cp $CO $C
echo "DONE 0"
