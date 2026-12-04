cd /home/user/workspace/pin741; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.sliver.ts
one(){ cp ../tmp/lights.sliver.ts $L; sed -i "$2" $L; node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6914 --format hd --columns 1 --keep --name sl_$1 >../sliver_$1.log 2>&1; echo "$1 $(grep -a PROBLEMS ../sliver_$1.log | cut -c1-60)"; }
one fire "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/"
one air "1697s/  b.mesh.visible = n > 0/  b.mesh.visible = false/"
one roof "1978s/  b.mesh.visible = n > 0/  b.mesh.visible = false/"
one floor "s/  f.mesh.visible = n > 0/  f.mesh.visible = false/"
cp ../tmp/lights.sliver.ts $L
