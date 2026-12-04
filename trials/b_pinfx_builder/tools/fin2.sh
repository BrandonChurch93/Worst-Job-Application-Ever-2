cd /home/user/workspace/clean; L=src/table/real/lights/pinfx.ts; cp $L ../tmp/lights.fin.ts
on(){ node pipeline/change002/pinfx-dbg.mjs --event drain --frames $1 --format hd --tier final --columns 1 --keep --name finOn >../fin.log 2>&1; cp out/work/pinfx/finOn/$1.png ../fin/on_$1.png; cp out/work/pinfx/finOn/$1.json ../fin/on_$1.json; echo "on $1 $? $(date -u +%H:%M:%SZ) $(grep PROBLEMS ../fin.log | cut -c1-200)"; }
off(){ sed -i "s/    m.mesh.visible = list.length > 0/    m.mesh.visible = false/; s/  b.mesh.visible = n > 0/  b.mesh.visible = false/; s/  f.mesh.visible = n > 0/  f.mesh.visible = false/" $L
 node pipeline/change002/pinfx-dbg.mjs --event drain --frames $1 --format hd --tier final --columns 1 --keep --name finOff >../fin.log 2>&1; cp out/work/pinfx/finOff/$1.png ../fin/off_$1.png; echo "off $1 $? $(date -u +%H:%M:%SZ) $(grep PROBLEMS ../fin.log | cut -c1-200)"; cp ../tmp/lights.fin.ts $L; }
for j in "$@"; do ${j%%:*} ${j##*:}; done
echo "DONE 0"
