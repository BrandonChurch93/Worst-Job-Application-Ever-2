cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.fin.ts
on(){ node pipeline/change002/pinfx-frames.mjs --event drain --frames $1 --format hd --tier final --columns 1 --keep --name finOn >../fin.log 2>&1; echo "on $1 $? $(date -u +%H:%M:%SZ)"; }
off(){ sed -i "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/; s/  b.mesh.visible = n > 0/  b.mesh.visible = false/; s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" $L
 node pipeline/change002/pinfx-frames.mjs --event drain --frames $1 --format hd --tier final --columns 1 --keep --name finOff >../fin.log 2>&1; echo "off $1 $? $(date -u +%H:%M:%SZ)"; cp ../tmp/lights.fin.ts $L; }
on 6914; off 6914; on 6912; off 6912
echo "DONE 0"
